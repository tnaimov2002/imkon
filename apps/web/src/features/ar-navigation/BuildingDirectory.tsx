import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Star, AlertTriangle, Building2 } from 'lucide-react';
import { getBuildings, localized, type ArnBuilding } from './arNavigationApi';

interface Props { onBack: () => void; onGoIndoor: (buildingId: string) => void; }

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';

function ScoreStars({ score }: { score: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} size={12} fill={s <= Math.round(score) ? '#22d3ee' : 'none'} stroke={s <= Math.round(score) ? '#22d3ee' : '#9ca3af'} aria-hidden="true" />
      ))}
      <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0e7490', marginLeft: '0.2rem' }}>{score.toFixed(1)}</span>
    </div>
  );
}

export function BuildingDirectory({ onBack, onGoIndoor }: Props) {
  const { t, i18n } = useTranslation('ar-navigation');
  const [state, setState] = useState<LoadState>('loading');
  const [buildings, setBuildings] = useState<ArnBuilding[]>([]);

  const load = useCallback(async () => {
    setState('loading');
    const res = await getBuildings();
    if (res.backendMissing) { setState('unavailable'); return; }
    if (res.error) { setState('error'); return; }
    setBuildings(res.items);
    setState('ready');
  }, []);

  useEffect(() => { load(); }, [load]);

  const featureLabel = (key: string): string => {
    const localizedLabel = t(`buildingsView.feature.${key}`, { defaultValue: '' });
    return localizedLabel || key.replace(/_/g, ' ');
  };

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('buildingsView.back')}</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🏗️ {t('buildingsView.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('buildingsView.subtitle')}</p>

      {state === 'loading' && (
        <div className="ar-grid-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="ar-skeleton-card" style={{ height: 160 }} />)}</div>
      )}

      {(state === 'unavailable' || state === 'error') && (
        <div className="ar-state" role={state === 'error' ? 'alert' : 'status'}>
          <AlertTriangle size={28} aria-hidden="true" />
          <p>{state === 'unavailable' ? t('common.unavailable') : t('common.error')}</p>
          <button className="ar-btn ar-btn-outline" onClick={load}>{t('common.retry')}</button>
        </div>
      )}

      {state === 'ready' && (
        buildings.length === 0 ? (
          <p className="ar-state" role="status"><Building2 size={28} aria-hidden="true" />{t('buildingsView.noBuildings')}</p>
        ) : (
          <div className="ar-grid-2" role="list">
            {buildings.map(b => {
              const name = localized(b.name, i18n.language);
              const features = b.accessibility_features ?? [];
              const score = b.a11y_score ?? 0;
              return (
                <div key={b.id} className="ar-card" role="listitem" style={{ overflow: 'visible' }}>
                  <div style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--ar-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-hidden="true">
                        <Building2 size={24} color="white" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{name}</div>
                        {b.address && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.address}</div>}
                        <div aria-label={t('buildingsView.scoreLabel', { score: score.toFixed(1) })}>
                          <ScoreStars score={score} />
                        </div>
                      </div>
                    </div>
                    {features.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                        {features.map(f => <span key={f} className="ar-badge ar-badge-green">{featureLabel(f)}</span>)}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.75rem' }}>
                      {b.building_type && <span className="ar-badge ar-badge-cyan">{b.building_type}</span>}
                      {typeof b.floor_count === 'number' && <span>{t('buildingsView.floorCount', { count: b.floor_count })}</span>}
                    </div>
                    {b.has_indoor_nav && (
                      <button className="ar-btn ar-btn-primary" onClick={() => onGoIndoor(b.id)} style={{ width: '100%', fontSize: '0.8rem' }}>
                        🏢 {t('buildingsView.indoorNav')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
