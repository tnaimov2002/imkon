/**
 * RecoveryDocumentUpload — 10-category medical document upload
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: Category labels, data handling
 * descriptions, and privacy notices must be reviewed.
 *
 * Supports drag-and-drop, multi-file per category, status tracking.
 * Files are stored in a private Supabase storage bucket.
 */
import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Upload, FileText, X, CheckCircle, AlertCircle,
  ShieldAlert, ChevronRight, Info, Loader2,
  Stethoscope, TestTube, Image as ImageIcon, Scissors,
  HeartPulse, Pill, Building, Dna, Brain, FileUp,
} from 'lucide-react';

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/heic',
  'image/webp',
];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  category: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  file: File;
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
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [categoryStatuses, setCategoryStatuses] = useState<Record<string, CategoryStatus>>({});
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const getFilesForCategory = (cat: string) => files.filter(f => f.category === cat);
  const totalFiles = files.length;

  const handleFiles = useCallback((fileList: FileList, category: string) => {
    const newFiles: UploadedFile[] = [];
    Array.from(fileList).forEach(file => {
      if (!ALLOWED_TYPES.includes(file.type)) return;
      if (file.size > MAX_FILE_SIZE) return;
      newFiles.push({
        id: `${category}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        category,
        status: 'done', // In production, this would track real upload progress
        file,
      });
    });
    setFiles(prev => [...prev, ...newFiles]);
    // Mark category as available
    setCategoryStatuses(prev => ({ ...prev, [category]: 'available' }));
  }, []);

  const removeFile = (fileId: string) => {
    setFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      // If no more files in this category, remove the status
      const removedFile = prev.find(f => f.id === fileId);
      if (removedFile) {
        const remaining = updated.filter(f => f.category === removedFile.category);
        if (remaining.length === 0) {
          setCategoryStatuses(s => {
            const ns = { ...s };
            delete ns[removedFile.category];
            return ns;
          });
        }
      }
      return updated;
    });
  };

  const setCategoryUnavailable = (cat: string, status: 'unavailable' | 'later') => {
    setCategoryStatuses(prev => ({ ...prev, [cat]: status }));
    setExpandedCategory(null);
  };

  const handleContinue = () => {
    onContinue(files, categoryStatuses);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Can continue if at least 1 file uploaded OR all categories marked
  const categoriesHandled = CATEGORIES.filter(c => categoryStatuses[c.key] || getFilesForCategory(c.key).length > 0).length;
  const canContinue = totalFiles > 0;

  return (
    <div className="recovery-docs">
      <h1 className="recovery-consent__heading">{t('documents.heading')}</h1>
      <p className="recovery-consent__sub">{t('documents.sub')}</p>

      {/* Summary bar */}
      <div className="recovery-docs__summary">
        <div className="recovery-docs__summary-stat">
          <FileUp size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          <span>{t('documents.files_uploaded', { count: totalFiles })}</span>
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

          return (
            <div key={key} className={`recovery-docs__category ${isExpanded ? 'recovery-docs__category--expanded' : ''}`}>
              {/* Category header */}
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
                  {catFiles.length > 0 ? (
                    <span className="recovery-docs__badge recovery-docs__badge--done">
                      <CheckCircle size={12} aria-hidden="true" /> {catFiles.length}
                    </span>
                  ) : status === 'unavailable' ? (
                    <span className="recovery-docs__badge recovery-docs__badge--na">{t('documents.status_unavailable')}</span>
                  ) : status === 'later' ? (
                    <span className="recovery-docs__badge recovery-docs__badge--later">{t('documents.status_later')}</span>
                  ) : null}
                </div>
              </button>

              {/* Expanded area */}
              {isExpanded && (
                <div className="recovery-docs__category-body">
                  {/* Uploaded files */}
                  {catFiles.length > 0 && (
                    <div className="recovery-docs__files-list">
                      {catFiles.map(f => (
                        <div key={f.id} className="recovery-docs__file-item">
                          <FileText size={14} style={{ color: 'var(--recovery-fg-muted)', flexShrink: 0 }} aria-hidden="true" />
                          <span className="recovery-docs__file-name">{f.name}</span>
                          <span className="recovery-docs__file-size">{formatSize(f.size)}</span>
                          <button
                            className="recovery-docs__file-remove"
                            onClick={(e) => { e.stopPropagation(); removeFile(f.id); }}
                            aria-label={`Remove ${f.name}`}
                          >
                            <X size={14} />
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
                        inputRef.current?.setAttribute('data-category', key);
                        inputRef.current?.click();
                      }
                    }}
                  >
                    <Upload size={20} style={{ color: 'var(--recovery-fg-muted)' }} aria-hidden="true" />
                    <span>{t('documents.upload_here')}</span>
                    <span style={{ fontSize: '0.6875rem', color: '#9ca3af' }}>{t('documents.upload_formats')}</span>
                  </div>

                  {/* Mark as unavailable / later */}
                  <div className="recovery-docs__category-alt-actions">
                    <button
                      className="recovery-docs__alt-btn"
                      onClick={() => setCategoryUnavailable(key, 'unavailable')}
                    >
                      {t('documents.status_unavailable')}
                    </button>
                    <button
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
          if (e.target.files) {
            const cat = inputRef.current?.getAttribute('data-category') || 'vitek';
            handleFiles(e.target.files, cat);
          }
          if (inputRef.current) inputRef.current.value = '';
        }}
        aria-hidden="true"
      />

      {/* Actions */}
      <div className="recovery-consent__actions" style={{ marginTop: 24 }}>
        <button className="recovery-btn recovery-btn--secondary" onClick={onBack}>
          {t('analysis_init.back')}
        </button>
        <button
          className="recovery-btn recovery-btn--primary"
          onClick={handleContinue}
          disabled={!canContinue}
          style={{ opacity: canContinue ? 1 : 0.5 }}
        >
          {t('documents.continue')}
          <ChevronRight size={16} aria-hidden="true" />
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
