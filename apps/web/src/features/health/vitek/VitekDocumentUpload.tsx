import { useState, useRef, useCallback, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Upload, X, FileText, Image, File, ArrowLeft,
  CheckCircle, Plus, ArrowRight, Eye, AlertTriangle,
} from 'lucide-react';
import {
  uploadMedicalDocument, createDocumentRecord, getDocumentSignedUrl,
  formatFileSize, formatSpeed,
  FILE_CATEGORY_VALUES,
  type UploadFileEntry, type UploadProgress,
} from '../healthApi';

/* ── Constants ── */
const ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg', 'image/png', 'image/heic',
];
const ACCEPTED_EXTENSIONS = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.heic';
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const MAX_TOTAL_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_FILE_COUNT = 20;
const MIN_FILE_SIZE = 1024; // 1KB

interface VitekDocumentUploadProps {
  onUploadComplete: (documentIds: string[]) => void;
  onBack: () => void;
  userId: string;
}

type UploadPhase = 'selecting' | 'uploading' | 'success';

function getFileIcon(type: string) {
  if (type === 'application/pdf') return <FileText aria-hidden="true" />;
  if (type.startsWith('image/')) return <Image aria-hidden="true" />;
  return <File aria-hidden="true" />;
}

/**
 * VITEK Document Upload — multi-file drag-and-drop with real per-file progress.
 *
 * Uploads to the private medical-documents bucket under the owner's folder,
 * computes a real SHA-256 file hash, persists a hlth_medical_documents row per
 * file, and only continues when at least one record persisted. All feedback is
 * announced via aria-live regions. Fully localized.
 */
export function VitekDocumentUpload({ onUploadComplete, onBack, userId }: VitekDocumentUploadProps) {
  const { t } = useTranslation('health');
  const [phase, setPhase] = useState<UploadPhase>('selecting');
  const [files, setFiles] = useState<UploadFileEntry[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, UploadProgress>>({});
  const [uploadedIds, setUploadedIds] = useState<string[]>([]);
  const [uploadedPaths, setUploadedPaths] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalSize = files.reduce((sum, f) => sum + f.file.size, 0);

  /* ── File validation ── */
  const validateFile = useCallback((file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|jpg|jpeg|png|heic)$/i)) {
      return t('vitek.upload.err_type', { name: file.name });
    }
    if (file.size > MAX_FILE_SIZE) {
      return t('vitek.upload.err_too_large', { name: file.name });
    }
    if (file.size < MIN_FILE_SIZE) {
      return t('vitek.upload.err_too_small', { name: file.name });
    }
    return null;
  }, [t]);

  /* ── Add files ── */
  const addFiles = useCallback((fileList: FileList) => {
    const newErrors: string[] = [];
    const newFiles: UploadFileEntry[] = [];

    Array.from(fileList).forEach((file) => {
      if (files.length + newFiles.length >= MAX_FILE_COUNT) {
        newErrors.push(t('vitek.upload.err_max_count', { max: MAX_FILE_COUNT }));
        return;
      }

      const newTotal = totalSize + newFiles.reduce((s, f) => s + f.file.size, 0) + file.size;
      if (newTotal > MAX_TOTAL_SIZE) {
        newErrors.push(t('vitek.upload.err_total_size'));
        return;
      }

      const error = validateFile(file);
      if (error) {
        newErrors.push(error);
        return;
      }

      if (files.some((f) => f.file.name === file.name && f.file.size === file.size)) {
        newErrors.push(t('vitek.upload.err_duplicate', { name: file.name }));
        return;
      }

      newFiles.push({
        file,
        category: 'vitek_certificate',
        id: crypto.randomUUID(),
      });
    });

    if (newErrors.length) setErrors(newErrors);
    if (newFiles.length) {
      setFiles((prev) => [...prev, ...newFiles]);
      setErrors([]);
    }
  }, [files, totalSize, validateFile, t]);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const changeCategory = useCallback((id: string, category: string) => {
    setFiles((prev) => prev.map((f) => f.id === id ? { ...f, category } : f));
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  /* ── Preview a successfully uploaded file via a short-lived signed URL ── */
  const previewFile = useCallback(async (fileId: string) => {
    const path = uploadedPaths[fileId];
    if (!path) return;
    const { url, error } = await getDocumentSignedUrl(path);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else if (error) {
      setErrors((prev) => [...prev, error]);
    }
  }, [uploadedPaths]);

  /* ── Start upload ── */
  const handleStartUpload = useCallback(async () => {
    if (files.length === 0) return;
    setPhase('uploading');
    setErrors([]);

    const completedIds: string[] = [];
    const completedPaths: Record<string, string> = {};
    const uploadErrors: string[] = [];
    let sawBackendMissing = false;

    const initialProgress: Record<string, UploadProgress> = {};
    files.forEach((f) => {
      initialProgress[f.id] = {
        fileId: f.id,
        progress: 0,
        bytesUploaded: 0,
        totalBytes: f.file.size,
        status: 'pending',
      };
    });
    setProgressMap(initialProgress);

    for (const fileEntry of files) {
      const { path, fileHash, error } = await uploadMedicalDocument(
        userId,
        fileEntry,
        (progress) => {
          setProgressMap((prev) => ({ ...prev, [fileEntry.id]: progress }));
        },
      );

      if (error) {
        uploadErrors.push(`"${fileEntry.file.name}": ${error}`);
        setProgressMap((prev) => {
          const existing = prev[fileEntry.id];
          const errorProgress: UploadProgress = {
            fileId: existing?.fileId ?? fileEntry.id,
            progress: existing?.progress ?? 0,
            bytesUploaded: existing?.bytesUploaded ?? 0,
            totalBytes: existing?.totalBytes ?? fileEntry.file.size,
            status: 'error',
            error,
          };
          return { ...prev, [fileEntry.id]: errorProgress };
        });
        continue;
      }

      const { id: docId, error: dbError, backendMissing } = await createDocumentRecord(
        userId, fileEntry, path, fileHash,
      );
      if (dbError) {
        if (backendMissing) sawBackendMissing = true;
        uploadErrors.push(t('vitek.upload.err_db', { name: fileEntry.file.name, error: dbError }));
      } else {
        completedIds.push(docId);
        completedPaths[fileEntry.id] = path;
      }
    }

    setUploadedIds(completedIds);
    setUploadedPaths(completedPaths);

    if (sawBackendMissing) {
      setErrors([t('vitek.upload.err_backend_missing')]);
    } else if (uploadErrors.length) {
      setErrors(uploadErrors);
    }

    if (completedIds.length > 0) {
      setPhase('success');
    } else {
      // Nothing persisted — do NOT continue the flow. Return to selection so the
      // user can retry honestly.
      if (!sawBackendMissing && !uploadErrors.length) {
        setErrors([t('vitek.upload.err_none_uploaded')]);
      }
      setPhase('selecting');
    }
  }, [files, userId, t]);

  /* ── Overall upload progress ── */
  const overallProgress = (() => {
    const entries = Object.values(progressMap);
    if (entries.length === 0) return 0;
    const totalBytes = entries.reduce((s, p) => s + p.totalBytes, 0);
    const uploadedBytes = entries.reduce((s, p) => s + p.bytesUploaded, 0);
    return totalBytes > 0 ? Math.round((uploadedBytes / totalBytes) * 100) : 0;
  })();

  const completedFiles = Object.values(progressMap).filter((p) => p.status === 'done').length;

  /* ═══ RENDER ═══ */

  /* ── Success Screen ── */
  if (phase === 'success') {
    return (
      <div className="hlth-upload">
        <div className="hlth-upload-success">
          <div className="hlth-upload-success__icon" aria-hidden="true">
            <CheckCircle />
          </div>
          <h2 className="hlth-upload-success__title">{t('vitek.upload.success_title')}</h2>
          <p className="hlth-upload-success__info" role="status" aria-live="polite">
            {t('vitek.upload.success_info', { count: uploadedIds.length, size: formatFileSize(totalSize) })}
          </p>

          <div style={{ marginBottom: '1.5rem' }}>
            {files.filter((f) => progressMap[f.id]?.status === 'done').map((f) => (
              <div key={f.id} className="hlth-file-card hlth-file-card--done" style={{ marginBottom: '0.5rem' }}>
                <div className="hlth-file-card__icon">
                  <CheckCircle style={{ color: '#059669' }} aria-hidden="true" />
                </div>
                <div className="hlth-file-card__info">
                  <div className="hlth-file-card__name">{f.file.name}</div>
                  <div className="hlth-file-card__meta">{formatFileSize(f.file.size)}</div>
                </div>
                {uploadedPaths[f.id] && (
                  <button
                    className="hlth-file-card__remove"
                    onClick={() => previewFile(f.id)}
                    aria-label={t('vitek.upload.preview')}
                    title={t('vitek.upload.preview')}
                  >
                    <Eye style={{ width: 16, height: 16 }} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {errors.length > 0 && (
            <div className="hlth-inline-error" role="alert" style={{ marginBottom: '1rem', textAlign: 'left' }}>
              <AlertTriangle aria-hidden="true" />
              <div>
                {errors.map((err, i) => <p key={i} style={{ margin: 0 }}>{err}</p>)}
              </div>
            </div>
          )}

          <div className="hlth-upload-success__actions">
            <button
              className="hlth-btn hlth-btn--primary hlth-btn--lg"
              onClick={() => onUploadComplete(uploadedIds)}
            >
              {t('vitek.upload.confirm_analyze')}
              <ArrowRight aria-hidden="true" />
            </button>
            <button
              className="hlth-btn hlth-btn--secondary"
              onClick={() => { setPhase('selecting'); setProgressMap({}); }}
            >
              <Plus aria-hidden="true" /> {t('vitek.upload.add_more')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Uploading Screen ── */
  if (phase === 'uploading') {
    return (
      <div className="hlth-upload">
        <div className="hlth-upload__top-bar">
          <h1 className="hlth-upload__title">{t('vitek.upload.uploading_title')}</h1>
        </div>

        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f9fafb', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>
              {t('vitek.upload.overall', { percent: overallProgress })}
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
              {t('vitek.upload.file_count', { done: completedFiles, total: files.length })}
            </span>
          </div>
          <div
            className="hlth-file-card__progress-bar"
            style={{ height: '6px' }}
            role="progressbar"
            aria-valuenow={overallProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('vitek.upload.uploading_title')}
          >
            <div
              className="hlth-file-card__progress-fill"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        {/* Live announcement of overall progress for assistive tech */}
        <p className="hlth-sr-only" role="status" aria-live="polite">
          {t('vitek.upload.overall', { percent: overallProgress })}
        </p>

        {files.map((f) => {
          const p = progressMap[f.id];
          if (!p) return null;
          return (
            <div
              key={f.id}
              className={`hlth-file-card ${
                p.status === 'done' ? 'hlth-file-card--done' :
                p.status === 'error' ? 'hlth-file-card--error' :
                p.status === 'uploading' ? 'hlth-file-card--uploading' : ''
              }`}
            >
              <div className="hlth-file-card__icon">
                {p.status === 'done' ? (
                  <CheckCircle style={{ color: '#059669' }} aria-hidden="true" />
                ) : p.status === 'error' ? (
                  <X style={{ color: '#dc2626' }} aria-hidden="true" />
                ) : (
                  getFileIcon(f.file.type)
                )}
              </div>
              <div className="hlth-file-card__info">
                <div className="hlth-file-card__name">{f.file.name}</div>
                <div className="hlth-file-card__meta">
                  {formatFileSize(f.file.size)}
                  {p.error && <span style={{ color: '#dc2626' }}> · {p.error}</span>}
                </div>
                {p.status === 'uploading' && (
                  <div className="hlth-file-card__progress">
                    <div className="hlth-file-card__progress-bar">
                      <div
                        className="hlth-file-card__progress-fill"
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                    <div className="hlth-file-card__progress-text">
                      <span>{p.progress}% · {formatFileSize(p.bytesUploaded)} / {formatFileSize(p.totalBytes)}</span>
                      <span>{p.speed ? formatSpeed(p.speed) : ''}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {errors.length > 0 && (
          <div className="hlth-inline-error" role="alert" style={{ marginTop: '1rem' }}>
            <AlertTriangle aria-hidden="true" />
            <div>
              {errors.map((err, i) => <p key={i} style={{ margin: 0 }}>{err}</p>)}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ── Selecting Screen ── */
  return (
    <div className="hlth-upload">
      <div className="hlth-upload__top-bar">
        <button className="hlth-upload__back" onClick={onBack} aria-label={t('vitek.upload.back')}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} aria-hidden="true" />
        </button>
        <h1 className="hlth-upload__title">{t('vitek.upload.title')}</h1>
      </div>

      <div
        className={`hlth-dropzone ${isDragging ? 'hlth-dropzone--active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label={t('vitek.upload.dropzone_aria')}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          multiple
          onChange={(e) => e.target.files && addFiles(e.target.files)}
          style={{ display: 'none' }}
          aria-hidden="true"
        />
        <div className="hlth-dropzone__icon" aria-hidden="true">
          <Upload />
        </div>
        <p className="hlth-dropzone__text">{t('vitek.upload.dropzone')}</p>
        <p className="hlth-dropzone__hint">{t('vitek.upload.hint')}</p>
        <div className="hlth-dropzone__or">{t('vitek.upload.or')}</div>
        <button
          className="hlth-btn hlth-btn--secondary hlth-btn--sm"
          onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
        >
          {t('vitek.upload.choose_file')}
        </button>
      </div>

      {errors.length > 0 && (
        <div className="hlth-inline-error" role="alert" style={{ marginTop: '1rem' }}>
          <AlertTriangle aria-hidden="true" />
          <div>
            {errors.map((err, i) => <p key={i} style={{ margin: 0 }}>{err}</p>)}
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="hlth-files">
          <div className="hlth-files__header">
            <span className="hlth-files__count">{t('vitek.upload.selected_count', { count: files.length })}</span>
            <span className="hlth-files__total">{t('vitek.upload.total', { size: formatFileSize(totalSize) })}</span>
          </div>

          {files.map((f) => (
            <div key={f.id} className="hlth-file-card">
              <div className="hlth-file-card__icon">
                {getFileIcon(f.file.type)}
              </div>
              <div className="hlth-file-card__info">
                <div className="hlth-file-card__name">{f.file.name}</div>
                <div className="hlth-file-card__meta">
                  {formatFileSize(f.file.size)} · {f.file.type.split('/')[1]?.toUpperCase() || 'FILE'}
                </div>
              </div>
              <select
                className="hlth-file-card__category"
                value={f.category}
                onChange={(e) => changeCategory(f.id, e.target.value)}
                aria-label={t('vitek.upload.category_aria', { name: f.file.name })}
              >
                {FILE_CATEGORY_VALUES.map((value) => (
                  <option key={value} value={value}>{t(`vitek.upload.categories.${value}`)}</option>
                ))}
              </select>
              <button
                className="hlth-file-card__remove"
                onClick={() => removeFile(f.id)}
                aria-label={t('vitek.upload.remove', { name: f.file.name })}
              >
                <X style={{ width: 16, height: 16 }} aria-hidden="true" />
              </button>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
              <ArrowLeft aria-hidden="true" /> {t('vitek.upload.back')}
            </button>
            <button
              className="hlth-btn hlth-btn--primary"
              onClick={handleStartUpload}
              style={{ flex: 1 }}
            >
              <Upload aria-hidden="true" /> {t('vitek.upload.start_upload', { count: files.length })}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
