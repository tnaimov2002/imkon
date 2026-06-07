/**
 * RecoveryDocumentUpload — 10-category medical document upload
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: Category labels, data handling
 * descriptions, and privacy notices must be reviewed.
 *
 * Files are uploaded to a PRIVATE Supabase storage bucket and registered in
 * recovery.document_submissions (real SHA-256 hash, storage path only) before
 * the user can continue. Each file tracks real status transitions
 * (uploading -> done | error) with per-file error handling and aria-live
 * progress announcements.
 */
import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Upload, FileText, X, CheckCircle, AlertCircle,
  ShieldAlert, ChevronRight, Loader2,
  Stethoscope, TestTube, Image as ImageIcon, Scissors,
  HeartPulse, Pill, Building, Dna, Brain, FileUp,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './recoveryApi';

// Aligned with the private 'medical-documents' bucket policy (verified live):
// allowed mimes pdf/png/jpeg, 10 MB limit.
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  category: string;
  status: 'uploading' | 'done' | 'error';
  errorKey?: string;
  /** DB id once registered. */
  documentId?: string;
}

const CATEGORIES = [
  { key: 'vitek', icon: FileText, color: '#059669' },
  { key: 'diagnosis', icon: Stethoscope, color: '#2563eb' },
  { key: 'test_results', icon: TestTube, color: '#7c3aed' },
  { key: 'imaging', icon: ImageIcon, color: '#0891b2' },
  { key: 'surgical', icon: Scissors, color: '#dc2626' },
  { key: 'rehabilitation', icon: HeartPulse, color: '#059669' },
  { key: 'prescriptions', icon: Pill, color: '#d97706' },
  { key: 'inpatient', icon: Building, color: '#4f46e5' },
  { key: 'genetic', icon: Dna, color: '#c026d3' },
  { key: 'mental_health', icon: Brain, color: '#0ea5e9' },
] as const;

type CategoryStatus = 'available' | 'unavailable' | 'later';

interface RecoveryDocumentUploadProps {
  onContinue: (files: UploadedFile[], statuses: Record<string, CategoryStatus>) => void;
  onBack: () => void;
}

export function RecoveryDocumentUpload({ onContinue, onBack }: RecoveryDocumentUploadProps) {
  const { t } = useTranslation('recovery');
  const { user } = useAuth();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [categoryStatuses, setCategoryStatuses] = useState<Record<string, CategoryStatus>>({});
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const getFilesForCategory = (cat: string) => files.filter((f) => f.category === cat);
  const successfulFiles = files.filter((f) => f.status === 'done').length;
  const isUploading = files.some((f) => f.status === 'uploading');

  const setFileStatus = (id: string, patch: Partial<UploadedFile>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const uploadOne = useCallback(
    async (entry: UploadedFile, file: File) => {
      try {
        const documentId = await api.uploadMedicalDocument(entry.category, file);
        setFileStatus(entry.id, { status: 'done', documentId });
        setLiveMessage(t('documents.upload_success', { name: entry.name }));
      } catch {
        setFileStatus(entry.id, { status: 'error', errorKey: 'documents.upload_failed' });
        setLiveMessage(t('documents.upload_failed', { name: entry.name }));
        toast.error(t('documents.upload_failed', { name: entry.name }));
      }
    },
    [t],
  );

  const handleFiles = useCallback(
    (fileList: FileList, category: string) => {
      if (!user) {
        toast.error(t('documents.auth_required'));
        return;
      }
      const accepted: Array<{ entry: UploadedFile; file: File }> = [];
      Array.from(fileList).forEach((file) => {
        if (!ALLOWED_TYPES.includes(file.type)) {
          toast.error(t('documents.error_type', { name: file.name }));
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          toast.error(t('documents.error_size', { name: file.name }));
          return;
        }
        const entry: UploadedFile = {
          id: `${category}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          size: file.size,
          type: file.type,
          category,
          status: 'uploading',
        };
        accepted.push({ entry, file });
      });

      if (accepted.length === 0) return;

      setFiles((prev) => [...prev, ...accepted.map((a) => a.entry)]);
      setCategoryStatuses((prev) => ({ ...prev, [category]: 'available' }));
      setLiveMessage(t('documents.uploading_count', { count: accepted.length }));

      // Kick off real uploads.
      accepted.forEach(({ entry, file }) => void uploadOne(entry, file));
    },
    [user, t, uploadOne],
  );

  const removeFile = (fileId: string) => {
    setFiles((prev) => {
      const removedFile = prev.find((f) => f.id === fileId);
      const updated = prev.filter((f) => f.id !== fileId);
      if (removedFile) {
        const remaining = updated.filter((f) => f.category === removedFile.category);
        if (remaining.length === 0) {
          setCategoryStatuses((s) => {
            const ns = { ...s };
            delete ns[removedFile.category];
            return ns;
          });
        }
      }
      return updated;
    });
  };

  const retryFile = (entry: UploadedFile) => {
    // Re-uploads require re-selecting the file (the File object is not retained
    // after an error to avoid holding PHI in memory). Prompt re-selection.
    removeFile(entry.id);
    setExpandedCategory(entry.category);
    inputRef.current?.setAttribute('data-category', entry.category);
    inputRef.current?.click();
  };

  const setCategoryUnavailable = (cat: string, status: 'unavailable' | 'later') => {
    setCategoryStatuses((prev) => ({ ...prev, [cat]: status }));
    setExpandedCategory(null);
  };

  const handleContinue = () => {
    if (successfulFiles === 0) {
      toast.error(t('documents.need_one'));
      return;
    }
    if (isUploading) {
      toast.error(t('documents.wait_uploads'));
      return;
    }
    onContinue(files.filter((f) => f.status === 'done'), categoryStatuses);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const categoriesHandled = CATEGORIES.filter(
    (c) => categoryStatuses[c.key] || getFilesForCategory(c.key).length > 0,
  ).length;
  const canContinue = successfulFiles > 0 && !isUploading;

  return (
    <div className="recovery-docs">
      <h1 className="recovery-consent__heading">{t('documents.heading')}</h1>
      <p className="recovery-consent__sub">{t('documents.sub')}</p>

      {/* Live region for upload progress */}
      <div role="status" aria-live="polite" className="sr-only">{liveMessage}</div>

      {/* Summary bar */}
      <div className="recovery-docs__summary">
        <div className="recovery-docs__summary-stat">
          <FileUp size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          <span>{t('documents.files_uploaded', { count: successfulFiles })}</span>
        </div>
        <div className="recovery-docs__summary-progress">
          <span style={{ fontSize: '0.75rem', color: 'var(--recovery-fg-muted)' }}>
            {categoriesHandled} / {CATEGORIES.length}
          </span>
          <div className="recovery-docs__progress-bar">
            <div
              className="recovery-docs__progress-fill"
              style={{ width: `${(categoriesHandled / CATEGORIES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category cards */}
      <div className="recovery-docs__categories">
        {CATEGORIES.map(({ key, icon: Icon, color }) => {
          const catFiles = getFilesForCategory(key);
          const isExpanded = expandedCategory === key;
          const status = categoryStatuses[key];
          const doneCount = catFiles.filter((f) => f.status === 'done').length;

          return (
            <div key={key} className={`recovery-docs__category ${isExpanded ? 'recovery-docs__category--expanded' : ''}`}>
              <button
                className="recovery-docs__category-header"
                onClick={() => setExpandedCategory(isExpanded ? null : key)}
                aria-expanded={isExpanded}
              >
                <div className="recovery-docs__category-icon" style={{ background: `${color}15`, color }}>
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div className="recovery-docs__category-info">
                  <span className="recovery-docs__category-name">{t(`documents.cat_${key}`)}</span>
                  <span className="recovery-docs__category-desc">{t(`documents.cat_${key}_desc`)}</span>
                </div>
                <div className="recovery-docs__category-status">
                  {doneCount > 0 ? (
                    <span className="recovery-docs__badge recovery-docs__badge--done">
                      <CheckCircle size={12} aria-hidden="true" /> {doneCount}
                    </span>
                  ) : status === 'unavailable' ? (
                    <span className="recovery-docs__badge recovery-docs__badge--na">{t('documents.status_unavailable')}</span>
                  ) : status === 'later' ? (
                    <span className="recovery-docs__badge recovery-docs__badge--later">{t('documents.status_later')}</span>
                  ) : null}
                </div>
              </button>

              {isExpanded && (
                <div className="recovery-docs__category-body">
                  {catFiles.length > 0 && (
                    <div className="recovery-docs__files-list">
                      {catFiles.map((f) => (
                        <div key={f.id} className="recovery-docs__file-item">
                          {f.status === 'uploading' ? (
                            <Loader2 size={14} className="recovery-processing__spin" style={{ color: 'var(--recovery-primary)', flexShrink: 0 }} aria-hidden="true" />
                          ) : f.status === 'error' ? (
                            <AlertCircle size={14} style={{ color: '#dc2626', flexShrink: 0 }} aria-hidden="true" />
                          ) : (
                            <CheckCircle size={14} style={{ color: 'var(--recovery-primary)', flexShrink: 0 }} aria-hidden="true" />
                          )}
                          <span className="recovery-docs__file-name">{f.name}</span>
                          <span className="recovery-docs__file-size">
                            {f.status === 'uploading'
                              ? t('documents.status_uploading')
                              : f.status === 'error'
                                ? t('documents.status_error')
                                : formatSize(f.size)}
                          </span>
                          {f.status === 'error' && (
                            <button
                              type="button"
                              className="recovery-docs__alt-btn"
                              onClick={(e) => { e.stopPropagation(); retryFile(f); }}
                            >
                              {t('documents.retry')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="recovery-docs__file-remove"
                            onClick={(e) => { e.stopPropagation(); removeFile(f.id); }}
                            aria-label={t('documents.remove_file', { name: f.name })}
                          >
                            <X size={14} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Drop zone */}
                  <div
                    className="recovery-docs__dropzone"
                    onClick={() => {
                      inputRef.current?.setAttribute('data-category', key);
                      inputRef.current?.click();
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files, key);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={t('documents.upload_here')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inputRef.current?.setAttribute('data-category', key);
                        inputRef.current?.click();
                      }
                    }}
                  >
                    <Upload size={20} style={{ color: 'var(--recovery-fg-muted)' }} aria-hidden="true" />
                    <span>{t('documents.upload_here')}</span>
                    <span style={{ fontSize: '0.6875rem', color: '#9ca3af' }}>{t('documents.upload_formats')}</span>
                  </div>

                  <div className="recovery-docs__category-alt-actions">
                    <button
                      type="button"
                      className="recovery-docs__alt-btn"
                      onClick={() => setCategoryUnavailable(key, 'unavailable')}
                    >
                      {t('documents.status_unavailable')}
                    </button>
                    <button
                      type="button"
                      className="recovery-docs__alt-btn"
                      onClick={() => setCategoryUnavailable(key, 'later')}
                    >
                      {t('documents.status_later')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hidden file input shared across categories */}
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        multiple
        className="hidden"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files.length) {
            const cat = inputRef.current?.getAttribute('data-category') || 'vitek';
            handleFiles(e.target.files, cat);
          }
          if (inputRef.current) inputRef.current.value = '';
        }}
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Actions */}
      <div className="recovery-consent__actions" style={{ marginTop: 24 }}>
        <button className="recovery-btn recovery-btn--secondary" onClick={onBack} disabled={isUploading}>
          {t('analysis_init.back')}
        </button>
        <button
          className="recovery-btn recovery-btn--primary"
          onClick={handleContinue}
          disabled={!canContinue}
          aria-disabled={!canContinue}
          style={{ opacity: canContinue ? 1 : 0.5 }}
        >
          {isUploading ? (
            <>
              <span className="sr-only" role="status">{t('loading')}</span>
              <Loader2 size={16} className="recovery-processing__spin" aria-hidden="true" />
            </>
          ) : (
            <>
              {t('documents.continue')}
              <ChevronRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
