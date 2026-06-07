import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Pill, Search, BadgeCheck, AlertTriangle, RefreshCw } from 'lucide-react';
import { getMedications, type HealthMedication } from '../healthApi';

interface HealthMedicationsProps {
  onBack: () => void;
}

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';

/**
 * Medications — lists hlth_medications with search + subsidized filter.
 * Honest loading / empty / unavailable / error states with retry.
 */
export function HealthMedications({ onBack }: HealthMedicationsProps) {
  const { t } = useTranslation('health');
  const [state, setState] = useState<LoadState>('loading');
  const [meds, setMeds] = useState<HealthMedication[]>([]);
  const [query, setQuery] = useState('');
  const [subsidizedOnly, setSubsidizedOnly] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    const result = await getMedications();
    if (result.backendMissing) { setState('unavailable'); return; }
    if (result.error) { setState('error'); return; }
    setMeds(result.items);
    setState('ready');
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return meds.filter((m) => {
      if (subsidizedOnly && !m.is_subsidized) return false;
      if (!q) return true;
      return (
        (m.name ?? '').toLowerCase().includes(q) ||
        (m.generic_name ?? '').toLowerCase().includes(q) ||
        (m.category ?? '').toLowerCase().includes(q)
      );
    });
  }, [meds, query, subsidizedOnly]);

  return (
    <div className="hlth-list-page">
      <div className="hlth-upload__top-bar">
        <button className="hlth-upload__back" onClick={onBack} aria-label={t('medications.back')}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} aria-hidden="true" />
        </button>
        <h1 className="hlth-upload__title">{t('medications.title')}</h1>
      </div>
      <p className="hlth-list-page__desc">{t('medications.desc')}</p>

      {state === 'loading' && (
        <div className="hlth-list" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="hlth-skeleton-card" />)}
        </div>
      )}

      {state === 'unavailable' && (
        <div className="hlth-state" role="status">
          <AlertTriangle aria-hidden="true" />
          <p>{t('medications.unavailable')}</p>
          <button className="hlth-btn hlth-btn--secondary" onClick={load}>
            <RefreshCw aria-hidden="true" /> {t('medications.retry')}
          </button>
        </div>
      )}

      {state === 'error' && (
        <div className="hlth-state" role="alert">
          <AlertTriangle aria-hidden="true" />
          <p>{t('medications.error')}</p>
          <button className="hlth-btn hlth-btn--secondary" onClick={load}>
            <RefreshCw aria-hidden="true" /> {t('medications.retry')}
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
              placeholder={t('medications.search')}
              aria-label={t('medications.search')}
            />
          </div>
          <label className="hlth-filter-toggle">
            <input
              type="checkbox"
              checked={subsidizedOnly}
              onChange={(e) => setSubsidizedOnly(e.target.checked)}
            />
            <span>{t('medications.filter_subsidized')}</span>
          </label>

          {filtered.length === 0 ? (
            <p className="hlth-empty" role="status">{t('medications.empty')}</p>
          ) : (
            <div className="hlth-list" role="list">
              {filtered.map((m) => (
                <div key={m.id} className="hlth-list-card" role="listitem">
                  <div className="hlth-list-card__icon" aria-hidden="true"><Pill /></div>
                  <div className="hlth-list-card__body">
                    <div className="hlth-list-card__title">{m.name}</div>
                    {m.generic_name && (
                      <div className="hlth-list-card__meta">{t('medications.generic', { name: m.generic_name })}</div>
                    )}
                    {m.category && <div className="hlth-list-card__meta">{m.category}</div>}
                    {m.description && <div className="hlth-list-card__meta">{m.description}</div>}
                    {m.is_subsidized && (
                      <div className="hlth-list-card__tag hlth-list-card__tag--green">
                        <BadgeCheck size={12} aria-hidden="true" />
                        {typeof m.subsidy_percent === 'number'
                          ? t('medications.subsidy_percent', { percent: m.subsidy_percent })
                          : t('medications.subsidized')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
