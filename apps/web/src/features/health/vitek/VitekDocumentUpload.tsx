import { useState, useRef, useCallback } from 'react';
import {
  Upload, X, FileText, Image, File, ArrowLeft,
  CheckCircle, Plus, ArrowRight,
} from 'lucide-react';
import {
  uploadMedicalDocument, createDocumentRecord,
  formatFileSize, formatSpeed,
  FILE_CATEGORIES,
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
  if (type === 'application/pdf') return <FileText />;
  if (type.startsWith('image/')) return <Image />;
  return <File />;
}

/**
 * VITEK Document Upload — THE KEY FIX.
 * Multi-file drag-and-drop with real per-file progress tracking.
 */
export function VitekDocumentUpload({ onUploadComplete, onBack, userId }: VitekDocumentUploadProps) {
  const [phase, setPhase] = useState<UploadPhase>('selecting');
  const [files, setFiles] = useState<UploadFileEntry[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, UploadProgress>>({});
  const [uploadedIds, setUploadedIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalSize = files.reduce((sum, f) => sum + f.file.size, 0);

  /* ── File validation ── */
  const validateFile = useCallback((file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|jpg|jpeg|png|heic)$/i)) {
      return `"${file.name}" — faqat PDF, Word va rasm fayllar qabul qilinadi.`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `"${file.name}" — fayl hajmi 20MB dan oshmasligi kerak.`;
    }
    if (file.size < MIN_FILE_SIZE) {
      return `"${file.name}" — fayl juda kichik (kamida 1KB).`;
    }
    return null;
  }, []);

  /* ── Add files ── */
  const addFiles = useCallback((fileList: FileList) => {
    const newErrors: string[] = [];
    const newFiles: UploadFileEntry[] = [];

    Array.from(fileList).forEach((file) => {
      // Check count
      if (files.length + newFiles.length >= MAX_FILE_COUNT) {
        newErrors.push(`Maksimum ${MAX_FILE_COUNT} ta fayl yuklash mumkin.`);
        return;
      }

      // Check total size
      const newTotal = totalSize + newFiles.reduce((s, f) => s + f.file.size, 0) + file.size;
      if (newTotal > MAX_TOTAL_SIZE) {
        newErrors.push('Jami fayl hajmi 100MB dan oshmasligi kerak.');
        return;
      }

      // Validate
      const error = validateFile(file);
      if (error) {
        newErrors.push(error);
        return;
      }

      // Check duplicate
      if (files.some((f) => f.file.name === file.name && f.file.size === file.size)) {
        newErrors.push(`"${file.name}" — bu fayl allaqachon qo'shilgan.`);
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
  }, [files, totalSize, validateFile]);

  /* ── Remove file ── */
  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  /* ── Change category ── */
  const changeCategory = useCallback((id: string, category: string) => {
    setFiles((prev) => prev.map((f) => f.id === id ? { ...f, category } : f));
  }, []);

  /* ── Drop handlers ── */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  /* ── Start upload ── */
  const handleStartUpload = useCallback(async () => {
    if (files.length === 0) return;
    setPhase('uploading');
    setErrors([]);

    const completedIds: string[] = [];
    const uploadErrors: string[] = [];

    // Initialize progress for all files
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

    // Upload files sequentially (to avoid overwhelming connection)
    for (const fileEntry of files) {
      const { path, error } = await uploadMedicalDocument(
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

      // Create DB record
      const { id: docId, error: dbError } = await createDocumentRecord(userId, fileEntry, path);
      if (dbError) {
        uploadErrors.push(`"${fileEntry.file.name}": DB xato — ${dbError}`);
      } else {
        completedIds.push(docId);
      }
    }

    setUploadedIds(completedIds);
    if (uploadErrors.length) setErrors(uploadErrors);

    if (completedIds.length > 0) {
      setPhase('success');
    }
  }, [files, userId]);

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
          <div className="hlth-upload-success__icon">
            <CheckCircle />
          </div>
          <h2 className="hlth-upload-success__title">
            Hujjatlaringiz muvaffaqiyatli yuklandi!
          </h2>
          <p className="hlth-upload-success__info">
            {uploadedIds.length} ta fayl ({formatFileSize(totalSize)}) yuklandi
          </p>

          {/* Uploaded files list */}
          <div style={{ marginBottom: '1.5rem' }}>
            {files.filter((f) => progressMap[f.id]?.status === 'done').map((f) => (
              <div key={f.id} className="hlth-file-card hlth-file-card--done" style={{ marginBottom: '0.5rem' }}>
                <div className="hlth-file-card__icon">
                  <CheckCircle style={{ color: '#059669' }} />
                </div>
                <div className="hlth-file-card__info">
                  <div className="hlth-file-card__name">{f.file.name}</div>
                  <div className="hlth-file-card__meta">{formatFileSize(f.file.size)}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="hlth-upload-success__actions">
            <button
              className="hlth-btn hlth-btn--primary hlth-btn--lg"
              onClick={() => onUploadComplete(uploadedIds)}
            >
              Hujjatni tasdiqlash va AI tahlil qildirish
              <ArrowRight />
            </button>
            <button
              className="hlth-btn hlth-btn--secondary"
              onClick={() => { setPhase('selecting'); setProgressMap({}); }}
            >
              <Plus /> Ko'proq hujjat qo'shish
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
          <h1 className="hlth-upload__title">Hujjatlar yuklanmoqda...</h1>
        </div>

        {/* Overall progress */}
        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f9fafb', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>
              Umumiy: {overallProgress}%
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
              {completedFiles} / {files.length} fayl
            </span>
          </div>
          <div className="hlth-file-card__progress-bar" style={{ height: '6px' }}>
            <div
              className="hlth-file-card__progress-fill"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        {/* Per-file progress */}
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
                  <CheckCircle style={{ color: '#059669' }} />
                ) : p.status === 'error' ? (
                  <X style={{ color: '#dc2626' }} />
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
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fca5a5' }}>
            {errors.map((err, i) => (
              <p key={i} style={{ fontSize: '0.8125rem', color: '#991b1b', marginBottom: '0.25rem' }}>{err}</p>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ── Selecting Screen ── */
  return (
    <div className="hlth-upload">
      <div className="hlth-upload__top-bar">
        <button className="hlth-upload__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} />
        </button>
        <h1 className="hlth-upload__title">Hujjatlarni yuklash</h1>
      </div>

      {/* Drop zone */}
      <div
        className={`hlth-dropzone ${isDragging ? 'hlth-dropzone--active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Hujjat yuklash maydonchasi"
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
        <div className="hlth-dropzone__icon">
          <Upload />
        </div>
        <p className="hlth-dropzone__text">Hujjatlarni bu yerga tashlang</p>
        <p className="hlth-dropzone__hint">
          PDF, Word, JPG, PNG, HEIC · Max 20MB per fayl · Max 20 ta fayl
        </p>
        <div className="hlth-dropzone__or">yoki</div>
        <button
          className="hlth-btn hlth-btn--secondary hlth-btn--sm"
          onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
        >
          Fayl tanlash
        </button>
      </div>

      {/* Error messages */}
      {errors.length > 0 && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fca5a5' }}>
          {errors.map((err, i) => (
            <p key={i} style={{ fontSize: '0.8125rem', color: '#991b1b', marginBottom: '0.25rem' }}>{err}</p>
          ))}
        </div>
      )}

      {/* File list */}
      {files.length > 0 && (
        <div className="hlth-files">
          <div className="hlth-files__header">
            <span className="hlth-files__count">{files.length} ta fayl tanlangan</span>
            <span className="hlth-files__total">Jami: {formatFileSize(totalSize)}</span>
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
                aria-label={`Fayl kategoriyasi: ${f.file.name}`}
              >
                {FILE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
              <button
                className="hlth-file-card__remove"
                onClick={() => removeFile(f.id)}
                aria-label={`Olib tashlash: ${f.file.name}`}
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
          ))}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
              <ArrowLeft /> Orqaga
            </button>
            <button
              className="hlth-btn hlth-btn--primary"
              onClick={handleStartUpload}
              style={{ flex: 1 }}
            >
              <Upload /> Yuklashni boshlash ({files.length} ta fayl)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
