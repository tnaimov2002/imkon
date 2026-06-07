/**
 * EarnedCertificates — the learner's real certificates from public.doc_certificates.
 *
 * Replaces the fabricated single certificate + fake "in progress" list. Reads
 * the user's own certificate rows (RLS scoped to auth.uid()). Honesty rules:
 *   - Empty state when the user has no certificates (no invented sample cert).
 *   - "Download" only renders when a real file_url exists.
 *   - "QR code" only renders when a real qr_code_url exists.
 *   - "Verified" badge only when the row is actually verified.
 * The "in progress toward a certificate" count is derived honestly from real
 * active enrolments (no completed_at), not from a hardcoded list.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, Award, Download, QrCode, ShieldCheck, Loader2, RefreshCw, GraduationCap,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './academyApi';
import type { AcademyCertificate } from './academyApi';

interface Props {
  onBack: () => void;
  onOpenCourse: (slug: string) => void;
}

function formatDate(iso: string | null, lang: string): string {
  if (!iso) return '';
  try {
    const locale = lang.startsWith('ru') ? 'ru-RU' : lang.startsWith('en') ? 'en-US' : 'uz-UZ';
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function EarnedCertificates({ onBack }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;
  const { session } = useAuth();

  const [certificates, setCertificates] = useState<AcademyCertificate[]>([]);
  const [inProgressCount, setInProgressCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const [certs, enrollments] = await Promise.all([
        api.getMyCertificates(),
        api.getMyEnrollments(),
      ]);
      setCertificates(certs);
      setInProgressCount(enrollments.filter((e) => !e.completed_at).length);
    } catch {
      setError(true);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const back = (
    <button className="acad-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  if (!session) {
    return (
      <div>
        {back}
        <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>{t('certs.title')}</h1>
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <Award size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
          <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('certs.sign_in_required')}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {back}
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>{t('certs.title')}</h1>

      {/* Honest derived stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#047857' }} aria-live="polite">{loading ? '—' : certificates.length}</div>
          <div style={{ fontSize: '0.62rem', color: '#4b5563' }}>{t('certs.stat_earned')}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0ea5e9' }} aria-live="polite">{loading ? '—' : inProgressCount}</div>
          <div style={{ fontSize: '0.62rem', color: '#4b5563' }}>{t('certs.stat_in_progress')}</div>
        </div>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
            <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Award size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('certs.error')}</p>
            <button className="acad-btn acad-btn-outline" onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : certificates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <GraduationCap size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', fontSize: '0.88rem', maxWidth: 360, margin: '0 auto' }}>{t('certs.empty')}</p>
          </div>
        ) : (
          <div className="acad-section">
            {certificates.map((c) => (
              <div key={c.id} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '2px solid #a7f3d0', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Award size={26} aria-hidden="true" style={{ color: 'white' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#111827' }}>{c.name}</div>
                    {c.issuer && <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>{c.issuer}</div>}
                    {c.issued_at && (
                      <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '0.1rem' }}>
                        {t('certs.issued_on', { date: formatDate(c.issued_at, lang) })}
                      </div>
                    )}
                  </div>
                  {c.verified && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', fontWeight: 600, color: '#047857', flexShrink: 0 }}>
                      <ShieldCheck size={14} aria-hidden="true" /> {t('certs.verified')}
                    </span>
                  )}
                </div>
                {(c.file_url || c.qr_code_url) && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                    {c.file_url && (
                      <a href={c.file_url} target="_blank" rel="noopener noreferrer" download className="acad-btn acad-btn-primary" style={{ fontSize: '0.72rem', padding: '0.3rem 0.7rem' }}>
                        <Download size={14} aria-hidden="true" /> {t('certs.download')}
                      </a>
                    )}
                    {c.qr_code_url && (
                      <a href={c.qr_code_url} target="_blank" rel="noopener noreferrer" className="acad-btn acad-btn-outline" style={{ fontSize: '0.72rem', padding: '0.3rem 0.7rem' }}>
                        <QrCode size={14} aria-hidden="true" /> {t('certs.qr')}
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
