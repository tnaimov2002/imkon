import { useEffect, useState } from 'react';
import { ArrowLeft, Download, RefreshCw, BadgeCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchCertificates,
  getCertificateDownloadUrl,
  type DocCertificate,
} from './documentsApi';

interface Props { onBack: () => void; }

export function CertificateLibrary({ onBack }: Props) {
  const { t } = useTranslation('documents');
  const { user } = useAuth();
  const [certs, setCerts] = useState<DocCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  async function load() {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await fetchCertificates(user.id);
    if (err) {
      setError(err);
      setCerts([]);
    } else {
      setCerts(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function handleDownload(cert: DocCertificate) {
    if (!cert.file_url) return;
    setDownloadingId(cert.id);
    const { data, error: err } = await getCertificateDownloadUrl(cert.file_url);
    setDownloadingId(null);
    if (err || !data) {
      toast.error(t('certificates.downloadError'));
      return;
    }
    window.open(data, '_blank', 'noopener,noreferrer');
  }

  const verifiedCount = certs.filter((c) => c.verified === true).length;

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🏅 {t('certificates.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{t('certificates.subtitle')}</p>

      {!user?.id ? (
        <div className="doc-state"><div className="doc-state-icon" aria-hidden="true">🔒</div><div className="doc-state-title">{t('common.signInRequired')}</div></div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '1.25rem' }}>
            {[
              { num: certs.length, label: t('certificates.counts.total'), color: '#4338ca' },
              { num: verifiedCount, label: t('certificates.counts.verified'), color: '#059669' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{loading ? '—' : s.num}</div>
                <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div aria-live="polite">
            {loading ? (
              <div>{[0, 1, 2].map((n) => <div key={n} className="doc-skel" style={{ height: 96, marginBottom: '0.6rem' }} aria-hidden="true" />)}</div>
            ) : error ? (
              <div className="doc-state doc-state-error" role="alert">
                <div className="doc-state-icon" aria-hidden="true">⚠️</div>
                <div className="doc-state-title">{t('common.errorTitle')}</div>
                <p style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>{t('common.errorBody')}</p>
                <button className="doc-btn doc-btn-primary" onClick={() => void load()}><RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}</button>
              </div>
            ) : certs.length === 0 ? (
              <div className="doc-state">
                <div className="doc-state-icon" aria-hidden="true">🏅</div>
                <div className="doc-state-title">{t('certificates.emptyTitle')}</div>
                <p style={{ fontSize: '0.8rem' }}>{t('certificates.emptyBody')}</p>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {certs.map((c) => (
                  <li key={c.id} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--doc-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }} aria-hidden="true">🏅</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{c.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
                          {c.issuer}
                          {c.issued_at && ` · ${c.issued_at}`}
                        </div>
                        <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                          {c.cert_type && <span className="doc-badge doc-badge-indigo">{c.cert_type}</span>}
                          {c.verified === true && (
                            <span className="doc-badge doc-badge-green">
                              <BadgeCheck size={11} aria-hidden="true" /> {t('certificates.verified')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {c.file_url && (
                      <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
                        <button
                          className="doc-btn doc-btn-outline"
                          style={{ fontSize: '0.74rem', padding: '0.35rem 0.7rem' }}
                          onClick={() => void handleDownload(c)}
                          disabled={downloadingId === c.id}
                          aria-busy={downloadingId === c.id}
                        >
                          <Download size={12} aria-hidden="true" /> {downloadingId === c.id ? t('common.loading') : t('certificates.download')}
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
