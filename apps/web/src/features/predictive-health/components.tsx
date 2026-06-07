/**
 * Predictive Health — shared presentational helpers.
 * Loading skeletons, error-with-retry, empty states, auth gate, and the
 * medical safety disclaimer. Keeps each screen small and consistent.
 */
import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw, Inbox, Lock, Stethoscope, Phone } from 'lucide-react';
import { Skeleton } from '@/components/ui';

/* ── Loading skeleton (list of cards) ── */
export function PhLoading({ rows = 3, label }: { rows?: number; label?: string }) {
  const { t } = useTranslation('predictive-health');
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label ?? t('common.loading')}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-[14px]" />
        ))}
      </div>
    </div>
  );
}

/* ── Error state with retry ── */
export function PhError({ message, onRetry }: { message?: string | null; onRetry: () => void }) {
  const { t } = useTranslation('predictive-health');
  return (
    <div
      role="alert"
      style={{
        background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '14px',
        padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      }}
    >
      <AlertTriangle size={20} style={{ color: '#dc2626', flexShrink: 0 }} aria-hidden="true" />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#991b1b' }}>{t('common.errorTitle')}</div>
        <div style={{ fontSize: '0.78rem', color: '#b91c1c', marginBottom: '0.6rem' }}>
          {message ?? t('common.errorBody')}
        </div>
        <button type="button" className="ph-btn ph-btn-outline" onClick={onRetry} style={{ fontSize: '0.78rem', padding: '0.4rem 0.9rem' }}>
          <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
        </button>
      </div>
    </div>
  );
}

/* ── Empty state ── */
export function PhEmpty({ title, body }: { title: string; body: string }) {
  return (
    <div
      style={{
        background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: '14px',
        padding: '1.5rem', textAlign: 'center',
      }}
    >
      <Inbox size={28} style={{ color: '#94a3b8', margin: '0 auto 0.5rem' }} aria-hidden="true" />
      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#334155' }}>{title}</div>
      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.25rem' }}>{body}</div>
    </div>
  );
}

/* ── Auth gate (sign-in required) ── */
export function PhAuthGate() {
  const { t } = useTranslation('predictive-health');
  return (
    <div
      role="status"
      style={{
        background: '#fff7ed', border: '1.5px solid #fed7aa', borderRadius: '14px',
        padding: '1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      }}
    >
      <Lock size={20} style={{ color: '#c2410c', flexShrink: 0 }} aria-hidden="true" />
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#9a3412' }}>{t('common.authTitle')}</div>
        <div style={{ fontSize: '0.78rem', color: '#c2410c' }}>{t('common.authBody')}</div>
      </div>
    </div>
  );
}

/* ── Medical safety disclaimer + triage guidance (used on symptoms/risk) ── */
export function PhMedicalDisclaimer({ emphatic = false }: { emphatic?: boolean }) {
  const { t } = useTranslation('predictive-health');
  return (
    <div
      role="note"
      style={{
        background: emphatic ? '#fef2f2' : '#fff7ed',
        borderRadius: '14px', padding: '0.85rem 1rem',
        border: `1.5px solid ${emphatic ? '#fecaca' : '#fed7aa'}`,
        marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      }}
    >
      <Stethoscope size={20} style={{ color: emphatic ? '#dc2626' : '#c2410c', flexShrink: 0 }} aria-hidden="true" />
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.82rem', color: emphatic ? '#991b1b' : '#9a3412' }}>
          {t('disclaimer.title')}
        </div>
        <div style={{ fontSize: '0.75rem', color: emphatic ? '#b91c1c' : '#c2410c', marginTop: '0.15rem' }}>
          {t('disclaimer.body')}
        </div>
        <a
          href="tel:103"
          className="ph-tel-link"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.5rem',
            fontWeight: 700, fontSize: '0.8rem', color: '#dc2626',
            background: '#fff', border: '1.5px solid #fecaca', borderRadius: '10px',
            padding: '0.35rem 0.7rem', minHeight: '36px',
          }}
        >
          <Phone size={14} aria-hidden="true" /> {t('disclaimer.emergency')}
        </a>
      </div>
    </div>
  );
}
