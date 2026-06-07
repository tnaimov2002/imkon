import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { toast } from 'sonner';
import {
  FileSignature, Upload, ChevronRight, CheckCircle2, Loader2,
  HardDrive, Clock, AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  uploadSignDocument,
  validateSignFile,
  requestSignature,
  formatFileSize,
  shortHash,
  type EimzoCertificate,
  type SignResult,
} from './eimzoApi';

interface Props {
  certificates: EimzoCertificate[];
  /** Notify parent (vault) that a new signing record may exist. */
  onSigned?: () => void;
}

type Step = 0 | 1 | 2 | 3;

interface UploadedDoc {
  file: File;
  path: string;
  hash: string;
}

const STEP_KEYS = ['document', 'certificate', 'signing', 'result'] as const;
const ACCEPT = '.pdf,.doc,.docx,.xml';

/**
 * Document signing flow — REAL pipeline:
 *  0. choose + upload a document to the owner-scoped bucket; compute REAL SHA-256.
 *  1. pick a certificate (must exist).
 *  2. invoke eimzo-sign with the real hash.
 *  3. show the HONEST result — 'signed' only when the government service is
 *     connected; otherwise 'pending government accreditation'. No fake hash, no
 *     fake success.
 */
export function SigningFlow({ certificates, onSigned }: Props) {
  const { t } = useTranslation('e-imzo');
  const { user } = useAuth();
  const [step, setStep] = useState<Step>(0);
  const [uploading, setUploading] = useState(false);
  const [doc, setDoc] = useState<UploadedDoc | null>(null);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [result, setResult] = useState<SignResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setStep(0);
    setDoc(null);
    setSelectedCertId(null);
    setResult(null);
    setSigning(false);
    setUploading(false);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!user?.id) {
      toast.error(t('common.loginRequired'));
      return;
    }
    const errKey = validateSignFile(file);
    if (errKey) {
      toast.error(t(`signing.upload.${errKey}`));
      return;
    }
    setUploading(true);
    const res = await uploadSignDocument(user.id, file);
    setUploading(false);
    if (!res.path || !res.fileHash) {
      toast.error(res.error || t('signing.upload.errUpload'));
      return;
    }
    setDoc({ file, path: res.path, hash: res.fileHash });
    toast.success(t('signing.upload.uploaded'));
  };

  const doSign = async () => {
    if (!doc || !user?.id) return;
    const cert = certificates.find((c) => c.id === selectedCertId);
    setStep(2);
    setSigning(true);
    const res = await requestSignature({
      documentHash: doc.hash,
      certificateRef: cert?.id ?? '',
      fileName: doc.file.name,
      filePath: doc.path,
    });
    setSigning(false);
    setResult(res);
    setStep(3);
    if (res.error) {
      toast.error(res.error || t('signing.signError'));
    } else if (res.configured && res.status === 'signed') {
      toast.success(t('signing.status.signed'));
    } else {
      // Honest pending state — NOT an error, NOT a fake success.
      toast.info(t('signing.pendingTitle'));
    }
    onSigned?.();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50">
            <FileSignature className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('signing.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('signing.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Step progress (non-color cue: number / check + aria-current) */}
        <ol className="flex items-center gap-1 mb-6" aria-label={t('signing.stepIndicator', { current: step + 1, total: 4 })}>
          {STEP_KEYS.map((key, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={key} className="flex items-center gap-1 flex-1" aria-current={current ? 'step' : undefined}>
                <span
                  className={
                    'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ' +
                    (i <= step ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-600')
                  }
                >
                  {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : i + 1}
                </span>
                <span
                  className="text-xs hidden sm:block"
                  style={{ color: i <= step ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}
                >
                  {t(`signing.steps.${key}`)}
                </span>
                {i < 3 && (
                  <span className={'flex-1 h-0.5 mx-1 ' + (i < step ? 'bg-emerald-600' : 'bg-gray-200')} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>

        {/* aria-live status for the whole flow */}
        <div aria-live="polite" className="sr-only">
          {uploading ? t('signing.upload.uploading') : ''}
          {signing ? t('signing.submitting') : ''}
        </div>

        {/* Step 0 — choose + upload document */}
        {step === 0 && (
          <div className="space-y-3">
            <div className="p-6 border-2 border-dashed rounded-xl text-center" style={{ borderColor: 'var(--theme-border)' }}>
              <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" aria-hidden="true" />
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('signing.upload.prompt')}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                {t('signing.upload.hint')}
              </p>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="sr-only"
                aria-label={t('signing.upload.choose')}
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <Button
                variant="outline"
                className="mt-3"
                isLoading={uploading}
                onClick={() => inputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {uploading ? t('signing.upload.uploading') : t('signing.upload.choose')}
              </Button>

              {doc && (
                <div className="mt-3 flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--theme-text)' }}>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{t('signing.upload.selected', { name: doc.file.name, size: formatFileSize(doc.file.size) })}</span>
                </div>
              )}
              {doc && (
                <div className="mt-1 text-xs font-mono" style={{ color: 'var(--theme-text-muted)' }}>
                  {t('signing.hashLabel')}: {shortHash(doc.hash)}
                </div>
              )}
            </div>
            <Button onClick={() => setStep(1)} className="w-full" disabled={!doc}>
              {t('signing.next')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}

        {/* Step 1 — select certificate */}
        {step === 1 && (
          <div className="space-y-3">
            <h3 className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
              {t('signing.selectCertTitle')}
            </h3>
            {certificates.length === 0 ? (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800" role="note">
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t('signing.noCertsForSigning')}</span>
              </div>
            ) : (
              <fieldset className="space-y-2">
                <legend className="sr-only">{t('signing.selectCertTitle')}</legend>
                {certificates.map((cert) => {
                  const selected = selectedCertId === cert.id;
                  return (
                    <label
                      key={cert.id}
                      className={
                        'flex items-center gap-3 w-full p-3 rounded-xl border text-left cursor-pointer ' +
                        (selected ? 'ring-2 ring-emerald-500' : '')
                      }
                      style={{ background: 'var(--theme-surface)' }}
                    >
                      <input
                        type="radio"
                        name="eimzo-cert"
                        className="sr-only"
                        checked={selected}
                        onChange={() => setSelectedCertId(cert.id)}
                      />
                      <HardDrive className="h-5 w-5 text-blue-500" aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{cert.name}</div>
                        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{cert.issuer || ''}</div>
                      </div>
                      {!cert.verified && (
                        <Badge variant="warning" size="sm">{t('certificates.status.unverified')}</Badge>
                      )}
                      {selected && <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />}
                    </label>
                  );
                })}
              </fieldset>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>{t('signing.back')}</Button>
              <Button onClick={doSign} className="flex-1" disabled={!selectedCertId}>
                {t('signing.sign')} <FileSignature className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2 — in progress (REAL pending: hashing already done, request inflight) */}
        {step === 2 && (
          <div className="text-center py-6 space-y-4" role="status" aria-live="polite">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-emerald-100">
              <Loader2 className="h-8 w-8 text-emerald-600 motion-safe:animate-spin" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>{t('signing.submitting')}</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('signing.computingHash')}</p>
            </div>
          </div>
        )}

        {/* Step 3 — HONEST result */}
        {step === 3 && result && (
          <ResultView result={result} doc={doc} onNew={reset} t={t} />
        )}
      </CardContent>
    </Card>
  );
}

interface ResultViewProps {
  result: SignResult;
  doc: UploadedDoc | null;
  onNew: () => void;
  t: TFunction<'e-imzo'>;
}

function ResultView({ result, doc, onNew, t }: ResultViewProps) {
  const isSigned = result.configured && result.status === 'signed';
  const isFailed = result.status === 'failed' || !!result.error;

  return (
    <div className="py-4 space-y-4" role="status" aria-live="polite">
      <div className="flex flex-col items-center text-center gap-2">
        {isSigned ? (
          <>
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-lg" style={{ color: 'var(--theme-text)' }}>
              {t('signing.status.signed')}
            </h3>
          </>
        ) : isFailed ? (
          <>
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="h-8 w-8 text-[#b00020]" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-lg" style={{ color: 'var(--theme-text)' }}>
              {t('signing.signError')}
            </h3>
            {result.error && <p className="text-sm text-[#b00020]">{result.error}</p>}
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
              <Clock className="h-8 w-8 text-amber-600" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-lg" style={{ color: 'var(--theme-text)' }}>
              {t('signing.pendingTitle')}
            </h3>
            <p className="text-sm max-w-md" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('signing.pendingBody')}
            </p>
          </>
        )}
      </div>

      {/* Real recorded facts only — never a fabricated hash */}
      <div className="p-3 rounded-xl mx-auto max-w-sm" style={{ background: 'var(--theme-surface-2)' }}>
        <dl className="grid grid-cols-1 gap-2 text-xs">
          <div>
            <dt style={{ color: 'var(--theme-text-muted)' }}>{t('signing.recordedHash')}</dt>
            <dd className="font-mono break-all" style={{ color: 'var(--theme-text)' }}>
              {doc?.hash ?? result.documentHash ?? '—'}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--theme-text-muted)' }}>{t('signing.statusLabel')}</dt>
            <dd>
              <Badge variant={isSigned ? 'success' : isFailed ? 'error' : 'warning'} size="sm">
                {t(`signing.status.${isSigned ? 'signed' : isFailed ? 'failed' : 'pending_accreditation'}`)}
              </Badge>
            </dd>
          </div>
          {result.signedAt && (
            <div>
              <dt style={{ color: 'var(--theme-text-muted)' }}>{t('signing.timeLabel')}</dt>
              <dd style={{ color: 'var(--theme-text)' }}>{new Date(result.signedAt).toLocaleString()}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="flex justify-center">
        <Button onClick={onNew}>{t('signing.newDocument')}</Button>
      </div>
    </div>
  );
}
