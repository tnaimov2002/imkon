import { useId, useRef, useState, type DragEvent } from 'react';
import { ArrowLeft, Upload, FileText, Sparkles, RefreshCw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  uploadDocument,
  analyzeDocument,
  recordFormAnalytics,
  validateUploadFile,
  type UploadedDoc,
} from './documentsApi';

interface Props { onBack: () => void; }

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FormUploadAnalyze({ onBack }: Props) {
  const { t, i18n } = useTranslation('documents');
  const { user } = useAuth();
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploaded, setUploaded] = useState<UploadedDoc | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{ available: boolean; content: string } | null>(null);

  async function handleFiles(fileList: FileList | null) {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    const file = fileList?.[0];
    if (!file) return;

    const invalid = validateUploadFile(file);
    if (invalid) {
      setUploadError(invalid);
      toast.error(t(`errors.${invalid}`, { defaultValue: t('errors.invalid') }));
      return;
    }

    setUploading(true);
    setUploadError(null);
    setAnalysis(null);
    const { data, error } = await uploadDocument(user.id, file);
    setUploading(false);
    if (error || !data) {
      setUploadError(error ?? 'upload_failed');
      toast.error(t('upload.uploadError'));
      return;
    }
    setUploaded(data);
    toast.success(t('upload.uploadSuccess'));
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    void handleFiles(e.dataTransfer.files);
  }

  async function handleAnalyze() {
    if (!uploaded || !user?.id) return;
    setAnalyzing(true);
    setAnalysis(null);
    const { data } = await analyzeDocument(uploaded.name, i18n.language);
    setAnalyzing(false);
    setAnalysis(data ?? { available: false, content: '' });
    void recordFormAnalytics({ userId: user.id, abandoned: false });
  }

  function reset() {
    setUploaded(null);
    setUploadError(null);
    setAnalysis(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📤 {t('upload.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{t('upload.subtitle')}</p>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}
        onChange={(e) => void handleFiles(e.target.files)}
        aria-label={t('upload.inputLabel')}
      />

      {!uploaded ? (
        <div>
          <label
            htmlFor={inputId}
            className="doc-card"
            style={{ display: 'block', background: '#f8fafc', borderRadius: '20px', border: '2px dashed #c7d2fe', padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer' }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
          >
            <Upload size={40} aria-hidden="true" style={{ color: '#818cf8', margin: '0 auto 1rem' }} />
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111827', marginBottom: '0.25rem' }}>
              {uploading ? t('upload.uploading') : t('upload.dropzone')}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{t('upload.formatsHint')}</div>
          </label>
          {uploadError && (
            <p className="doc-field-error" role="alert" style={{ marginTop: '0.5rem' }}>
              {t(`errors.${uploadError}`, { defaultValue: t('upload.uploadError') })}
            </p>
          )}
          <div aria-live="polite" className="sr-only">{uploading ? t('upload.uploading') : ''}</div>
        </div>
      ) : (
        <div>
          <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #c7d2fe', marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <FileText size={24} aria-hidden="true" style={{ color: '#4338ca' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{uploaded.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{formatBytes(uploaded.size)} · {t('upload.uploadedBadge')}</div>
            </div>
            <button className="doc-btn doc-btn-outline" style={{ minHeight: 36, padding: '0.3rem 0.6rem' }} onClick={reset} aria-label={t('upload.removeFile')}>
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          {!analysis ? (
            <button className="doc-btn doc-btn-primary" style={{ width: '100%' }} onClick={() => void handleAnalyze()} disabled={analyzing} aria-busy={analyzing}>
              <Sparkles size={14} aria-hidden="true" /> {analyzing ? t('upload.analyzing') : t('upload.analyzeButton')}
            </button>
          ) : analysis.available ? (
            <div>
              <div style={{ background: '#d1fae5', borderRadius: '12px', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.82rem', color: '#065f46' }} role="status">
                {t('upload.analyzeDone')}
              </div>
              <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
                <h2 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>🧠 {t('upload.resultsTitle')}</h2>
                <p style={{ fontSize: '0.84rem', color: '#374151', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{analysis.content}</p>
              </div>
              <button className="doc-btn doc-btn-outline" style={{ width: '100%' }} onClick={() => void handleAnalyze()}>
                <RefreshCw size={14} aria-hidden="true" /> {t('upload.reanalyze')}
              </button>
            </div>
          ) : (
            <div className="doc-notice" role="status">
              <span aria-hidden="true">ℹ️</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{t('upload.aiUnavailableTitle')}</div>
                <div>{t('upload.aiUnavailableBody')}</div>
                <button className="doc-btn doc-btn-outline" style={{ marginTop: '0.5rem', minHeight: 36 }} onClick={() => void handleAnalyze()}>
                  <RefreshCw size={13} aria-hidden="true" /> {t('common.retry')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>ℹ️ {t('upload.supportedTitle')}</h2>
        {(() => {
          const list = t('upload.supportedList', { returnObjects: true });
          return Array.isArray(list)
            ? (list as string[]).map((line) => (
                <div key={line} style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.2rem' }}>• {line}</div>
              ))
            : null;
        })()}
      </div>
    </div>
  );
}
