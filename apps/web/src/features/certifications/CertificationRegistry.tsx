/**
 * CertificationRegistry — public registry of REAL issued certificates.
 *
 * Replaces the previous 8 hardcoded fake people/organizations with a live read
 * from public.doc_certificates (anon SELECT — verification is a public path).
 * Search filters by holder/cert name and issuer. When the registry is empty
 * (which is the honest current state — no certificates issued yet), an explicit
 * empty state is shown rather than seeded names.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, RefreshCw, AlertCircle, Award, BadgeCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { listRegistry, type CertificateRow } from './certificationsApi';

interface Props { onBack: () => void; }

export function CertificationRegistry({ onBack }: Props) {
  const { t } = useTranslation('certifications');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState<CertificateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await listRegistry({ limit: 50 });
    if (res.error) {
      setError(res.error);
      setRows([]);
    } else {
      setRows(res.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  // Client-side filter over the real fetched rows.
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      (r.name ?? '').toLowerCase().includes(term) ||
      (r.issuer ?? '').toLowerCase().includes(term) ||
      (r.cert_type ?? '').toLowerCase().includes(term),
    );
  }, [rows, search]);

  return (
    <div>
      <button className="cert-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>
        {t('registry.title')}
      </h1>
      <p style={{ color: 'var(--theme-text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
        {t('registry.subtitle')}
      </p>

      <div style={{ position: 'relative', marginBottom: '1rem', maxWidth: 480 }}>
        <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--theme-text-muted)' }} />
        <label htmlFor="cert-registry-search" className="sr-only">{t('registry.searchLabel')}</label>
        <input
          id="cert-registry-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('registry.searchPlaceholder')}
          style={{ width: '100%', padding: '0.6rem 0.6rem 0.6rem 2rem', borderRadius: '10px', border: '1.5px solid var(--theme-border)', fontSize: '0.9rem', boxSizing: 'border-box', minHeight: 44, background: 'var(--theme-surface)', color: 'var(--theme-text)' }}
        />
      </div>

      {/* Loading */}
      {loading && (
        <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ background: 'var(--theme-surface)', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid var(--theme-border)', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Skeleton className="rounded-full" style={{ width: 44, height: 44 }} label={t('states.loading')} />
              <div style={{ flex: 1 }}>
                <Skeleton className="h-4 w-1/2" style={{ marginBottom: 6 }} />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div role="alert" style={{ background: 'var(--theme-surface)', borderRadius: '14px', padding: '1.5rem', border: '1.5px solid var(--theme-border)', textAlign: 'center' }}>
          <AlertCircle size={28} className="text-red-500" style={{ margin: '0 auto 0.5rem' }} aria-hidden="true" />
          <p style={{ fontWeight: 700, color: 'var(--theme-text)', marginBottom: '0.25rem' }}>{t('states.errorTitle')}</p>
          <p style={{ fontSize: '0.82rem', color: 'var(--theme-text-muted)', marginBottom: '1rem' }}>{error}</p>
          <Button variant="outline" size="sm" onClick={() => void load()}>
            <RefreshCw size={16} aria-hidden="true" /> {t('states.retry')}
          </Button>
        </div>
      )}

      {/* Empty (no certificates issued yet) */}
      {!loading && !error && rows.length === 0 && (
        <div style={{ background: 'var(--theme-surface)', borderRadius: '14px', padding: '2rem', border: '1.5px solid var(--theme-border)', textAlign: 'center' }}>
          <Award size={28} style={{ margin: '0 auto 0.5rem', color: 'var(--theme-text-muted)' }} aria-hidden="true" />
          <p style={{ fontWeight: 700, color: 'var(--theme-text)', marginBottom: '0.25rem' }}>{t('registry.emptyTitle')}</p>
          <p style={{ fontSize: '0.82rem', color: 'var(--theme-text-muted)', maxWidth: 380, margin: '0 auto' }}>{t('registry.empty')}</p>
        </div>
      )}

      {/* Results */}
      {!loading && !error && rows.length > 0 && (
        <>
          <div style={{ fontSize: '0.78rem', color: 'var(--theme-text-muted)', marginBottom: '0.75rem' }} aria-live="polite">
            {t('registry.count', { count: filtered.length })}
          </div>
          {filtered.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--theme-text-muted)', textAlign: 'center', padding: '1.5rem' }}>
              {t('registry.noMatch')}
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {filtered.map((r) => (
                <li key={r.id} style={{ background: 'var(--theme-surface)', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid var(--theme-border)', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--cert-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Award size={20} color="white" aria-hidden="true" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--theme-text)' }}>{r.name ?? t('registry.unnamed')}</div>
                    {r.cert_type && <div style={{ fontSize: '0.78rem', color: 'var(--cert-700)', fontWeight: 600 }}>{r.cert_type}</div>}
                    <div style={{ fontSize: '0.68rem', color: 'var(--theme-text-muted)' }}>
                      {r.issuer && <span>{r.issuer}</span>}
                      {r.issuer && r.issued_at && <span> · </span>}
                      {r.issued_at && <span>{t('registry.issued', { date: r.issued_at })}</span>}
                    </div>
                  </div>
                  {r.verified === true && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.68rem', color: '#059669', fontWeight: 600 }}>
                      <BadgeCheck size={14} aria-hidden="true" /> {t('registry.verified')}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
