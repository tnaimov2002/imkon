/**
 * CertificationVerify — REAL certificate verification.
 *
 * Replaces the previous string-prefix sham (any code starting with "IMKON" was
 * shown as valid with a hardcoded holder "Xurshidov Aziz"). Now performs a real
 * lookup against public.doc_certificates via certificationsApi.verifyCertificate,
 * and derives an honest status (valid / expired / unverified / not_found) from
 * the row's actual `verified` flag and metadata expiry. Nothing is fabricated;
 * an unknown code yields an honest "not found" state.
 *
 * QR: no QR-decode library exists in package.json (do NOT add deps), so the QR
 * action is an honest "camera scan coming soon" state rather than a non-working
 * button. Manual code entry is the supported path today.
 */
import { useState, useId, type FormEvent } from 'react';
import { ArrowLeft, Search, CheckCircle2, XCircle, AlertTriangle, Clock, Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import {
  verifyCertificate,
  type VerificationResult,
  type VerificationStatus,
} from './certificationsApi';

interface Props { onBack: () => void; }

const STATUS_STYLE: Record<VerificationStatus, { bg: string; border: string; text: string }> = {
  valid: { bg: '#ecfdf5', border: '#10b981', text: '#065f46' },
  expired: { bg: '#fffbeb', border: '#f59e0b', text: '#92400e' },
  unverified: { bg: '#eff6ff', border: '#3b82f6', text: '#1e40af' },
  not_found: { bg: '#fef2f2', border: '#ef4444', text: '#991b1b' },
};

export function CertificationVerify({ onBack }: Props) {
  const { t } = useTranslation('certifications');
  const [code, setCode] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showQrNote, setShowQrNote] = useState(false);
  const inputId = useId();
  const resultId = useId();

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setResult(null);
    const res = await verifyCertificate(trimmed);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setResult(res.data);
  };

  return (
    <div>
      <button className="cert-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
        {t('verify.title')}
      </h1>

      <form
        onSubmit={handleVerify}
        style={{ background: 'var(--theme-surface)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid var(--theme-border)', maxWidth: 440, margin: '0 auto' }}
      >
        <p style={{ fontSize: '0.85rem', color: 'var(--theme-text-secondary)', marginBottom: '1rem', textAlign: 'center' }}>
          {t('verify.prompt')}
        </p>

        <label htmlFor={inputId} style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--theme-text)' }}>
          {t('verify.codeLabel')}
        </label>
        <input
          id={inputId}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t('verify.placeholder')}
          autoComplete="off"
          aria-describedby={result || error ? resultId : undefined}
          style={{ width: '100%', padding: '0.7rem', borderRadius: '12px', border: '2px solid var(--theme-border)', fontSize: '0.95rem', textAlign: 'center', fontWeight: 600, marginBottom: '0.75rem', boxSizing: 'border-box', background: 'var(--theme-surface)', color: 'var(--theme-text)' }}
        />

        <Button type="submit" className="w-full" isLoading={loading} style={{ marginBottom: '0.6rem' }}>
          <Search size={16} aria-hidden="true" /> {t('verify.check')}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => setShowQrNote((v) => !v)}
          aria-expanded={showQrNote}
        >
          <Camera size={16} aria-hidden="true" /> {t('verify.scanQr')}
        </Button>

        {showQrNote && (
          <p
            role="status"
            style={{ marginTop: '0.6rem', fontSize: '0.78rem', color: 'var(--theme-text-muted)', textAlign: 'center', lineHeight: 1.5 }}
          >
            {t('verify.qrPending')}
          </p>
        )}

        {/* Result region (aria-live so screen readers announce the outcome) */}
        <div id={resultId} aria-live="polite">
          {error && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: STATUS_STYLE.not_found.bg, borderRadius: '14px', border: `2px solid ${STATUS_STYLE.not_found.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center', marginBottom: '0.2rem' }}>
                <XCircle size={20} color={STATUS_STYLE.not_found.border} aria-hidden="true" />
                <span style={{ fontWeight: 800, fontSize: '0.95rem', color: STATUS_STYLE.not_found.text }}>{t('verify.errorTitle')}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: STATUS_STYLE.not_found.text, textAlign: 'center' }}>{error}</div>
            </div>
          )}

          {result && !error && (
            <VerifyResultCard result={result} />
          )}
        </div>
      </form>
    </div>
  );
}

function VerifyResultCard({ result }: { result: VerificationResult }) {
  const { t } = useTranslation('certifications');
  const style = STATUS_STYLE[result.status];
  const cert = result.certificate;

  const Icon =
    result.status === 'valid' ? CheckCircle2
    : result.status === 'expired' ? Clock
    : result.status === 'unverified' ? AlertTriangle
    : XCircle;

  const holder = cert?.metadata?.holder_name ?? cert?.name ?? null;

  return (
    <div style={{ marginTop: '1rem', padding: '1rem', background: style.bg, borderRadius: '14px', border: `2px solid ${style.border}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center', marginBottom: '0.3rem' }}>
        <Icon size={22} color={style.border} aria-hidden="true" />
        <span style={{ fontWeight: 800, fontSize: '0.95rem', color: style.text }}>
          {t(`verify.status.${result.status}.title`)}
        </span>
      </div>
      <p style={{ fontSize: '0.78rem', color: style.text, textAlign: 'center', marginBottom: cert ? '0.6rem' : 0 }}>
        {t(`verify.status.${result.status}.desc`)}
      </p>

      {/* Only render real fields that actually exist on the row. */}
      {cert && (
        <dl style={{ fontSize: '0.78rem', color: style.text, margin: 0 }}>
          {holder && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', padding: '0.15rem 0' }}>
              <dt style={{ fontWeight: 600 }}>{t('verify.fields.holder')}</dt>
              <dd style={{ margin: 0, textAlign: 'right' }}>{holder}</dd>
            </div>
          )}
          {cert.cert_type && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', padding: '0.15rem 0' }}>
              <dt style={{ fontWeight: 600 }}>{t('verify.fields.type')}</dt>
              <dd style={{ margin: 0, textAlign: 'right' }}>{cert.cert_type}</dd>
            </div>
          )}
          {cert.issuer && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', padding: '0.15rem 0' }}>
              <dt style={{ fontWeight: 600 }}>{t('verify.fields.issuer')}</dt>
              <dd style={{ margin: 0, textAlign: 'right' }}>{cert.issuer}</dd>
            </div>
          )}
          {cert.issued_at && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', padding: '0.15rem 0' }}>
              <dt style={{ fontWeight: 600 }}>{t('verify.fields.issuedAt')}</dt>
              <dd style={{ margin: 0, textAlign: 'right' }}>{cert.issued_at}</dd>
            </div>
          )}
          {cert.metadata?.expires_at && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', padding: '0.15rem 0' }}>
              <dt style={{ fontWeight: 600 }}>{t('verify.fields.expiresAt')}</dt>
              <dd style={{ margin: 0, textAlign: 'right' }}>{cert.metadata.expires_at}</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
