import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin, Phone, Search, Accessibility, AlertTriangle, RefreshCw } from 'lucide-react';
import { getFacilities, type HealthFacility } from '../healthApi';

interface HealthFacilitiesProps {
  onBack: () => void;
}

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';

/**
 * Medical Facilities — lists hlth_facilities with search + accessibility filter.
 * Honest loading / empty / unavailable / error states with retry.
 */
export function HealthFacilities({ onBack }: HealthFacilitiesProps) {
  const { t } = useTranslation('health');
  const [state, setState] = useState<LoadState>('loading');
  const [facilities, setFacilities] = useState<HealthFacility[]>([]);
  const [query, setQuery] = useState('');
  const [accessibleOnly, setAccessibleOnly] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    const result = await getFacilities();
    if (result.backendMissing) { setState('unavailable'); return; }
    if (result.error) { setState('error'); return; }
    setFacilities(result.items);
    setState('ready');
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (accessibleOnly && !f.is_accessible) return false;
      if (!q) return true;
      return (
        (f.name ?? '').toLowerCase().includes(q) ||
        (f.city ?? '').toLowerCase().includes(q) ||
        (f.address ?? '').toLowerCase().includes(q)
      );
    });
  }, [facilities, query, accessibleOnly]);

  return (
    <div className="hlth-list-page">
      <div className="hlth-upload__top-bar">
        <button className="hlth-upload__back" onClick={onBack} aria-label={t('facilities.back')}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} aria-hidden="true" />
        </button>
        <h1 className="hlth-upload__title">{t('facilities.title')}</h1>
      </div>
      <p className="hlth-list-page__desc">{t('facilities.desc')}</p>

      {state === 'loading' && (
        <div className="hlth-list" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="hlth-skeleton-card" />)}
        </div>
      )}

      {state === 'unavailable' && (
        <div className="hlth-state" role="status">
          <AlertTriangle aria-hidden="true" />
          <p>{t('facilities.unavailable')}</p>
          <button className="hlth-btn hlth-btn--secondary" onClick={load}>
            <RefreshCw aria-hidden="true" /> {t('facilities.retry')}
          </button>
        </div>
      )}

      {state === 'error' && (
        <div className="hlth-state" role="alert">
          <AlertTriangle aria-hidden="true" />
          <p>{t('facilities.error')}</p>
          <button className="hlth-btn hlth-btn--secondary" onClick={load}>
            <RefreshCw aria-hidden="true" /> {t('facilities.retry')}
          </button>
        </div>
      )}

      {state === 'ready' && (
        <>
          <div className="hlth-search">
            <Search className="hlth-search__icon" aria-hidden="true" />
            <input
              type="search"
              className="hlth-search__input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('facilities.search')}
              aria-label={t('facilities.search')}
            />
          </div>
          <label className="hlth-filter-toggle">
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => setAccessibleOnly(e.target.checked)}
            />
            <span>{t('facilities.filter_accessible')}</span>
          </label>

          {filtered.length === 0 ? (
            <p className="hlth-empty" role="status">{t('facilities.empty')}</p>
          ) : (
            <div className="hlth-list" role="list">
              {filtered.map((f) => (
                <div key={f.id} className="hlth-list-card" role="listitem">
                  <div className="hlth-list-card__icon" aria-hidden="true"><MapPin /></div>
                  <div className="hlth-list-card__body">
                    <div className="hlth-list-card__title">{f.name}</div>
                    {(f.type || f.city) && (
                      <div className="hlth-list-card__meta">
                        {[f.type, f.city].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    {f.address && <div className="hlth-list-card__meta">{f.address}</div>}
                    {f.is_accessible && (
                      <div className="hlth-list-card__tag">
                        <Accessibility size={12} aria-hidden="true" /> {t('facilities.accessible')}
                      </div>
                    )}
                  </div>
                  {f.phone && (
                    <a href={`tel:${f.phone}`} className="hlth-btn hlth-btn--secondary hlth-btn--sm" aria-label={`${t('facilities.call')}: ${f.name}`}>
                      <Phone size={14} aria-hidden="true" /> {t('facilities.call')}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
