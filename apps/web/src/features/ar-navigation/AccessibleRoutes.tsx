import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ChevronRight, AlertTriangle, Route as RouteIcon } from 'lucide-react';
import { getRoutes, type ArnRoute } from './arNavigationApi';

interface Props { onBack: () => void; onGoAudio: () => void; }

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';

export function AccessibleRoutes({ onBack, onGoAudio }: Props) {
  const { t } = useTranslation('ar-navigation');
  const [state, setState] = useState<LoadState>('loading');
  const [routes, setRoutes] = useState<ArnRoute[]>([]);

  const load = useCallback(async () => {
    setState('loading');
    const res = await getRoutes();
    if (res.backendMissing) { setState('unavailable'); return; }
    if (res.error) { setState('error'); return; }
    setRoutes(res.items);
    setState('ready');
  }, []);

  useEffect(() => { load(); }, [load]);

  // Categorical educational guidance (not data) — static, non-interactive articles.
  const routeTypes = [
    { key: 'wheelchair', emoji: '♿', title: t('routesView.type.wheelchairTitle'), desc: t('routesView.type.wheelchairDesc'), color: '#d1fae5' },
    { key: 'visual', emoji: '👁️', title: t('routesView.type.visualTitle'), desc: t('routesView.type.visualDesc'), color: '#dbeafe' },
    { key: 'hearing', emoji: '🦻', title: t('routesView.type.hearingTitle'), desc: t('routesView.type.hearingDesc'), color: '#fef3c7' },
    { key: 'cognitive', emoji: '🧠', title: t('routesView.type.cognitiveTitle'), desc: t('routesView.type.cognitiveDesc'), color: '#ede9fe' },
  ];

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('routesView.back')}</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>♿ {t('routesView.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('routesView.subtitle')}</p>

      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>🎯 {t('routesView.typesTitle')}</h2>
        <div className="ar-grid">
          {routeTypes.map(r => (
            <div key={r.key} className="ar-card" style={{ cursor: 'default' }}>
              <div className="ar-card-banner" style={{ background: r.color }} aria-hidden="true">{r.emoji}</div>
              <div className="ar-card-body">
                <div className="ar-card-title">{r.title}</div>
                <div className="ar-card-desc">{r.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📍 {t('routesView.realRoutesTitle')}</h2>

        {state === 'loading' && <div aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="ar-skeleton-card" />)}</div>}

        {(state === 'unavailable' || state === 'error') && (
          <div className="ar-state" role={state === 'error' ? 'alert' : 'status'}>
            <AlertTriangle size={28} aria-hidden="true" />
            <p>{state === 'unavailable' ? t('common.unavailable') : t('common.error')}</p>
            <button className="ar-btn ar-btn-outline" onClick={load}>{t('common.retry')}</button>
          </div>
        )}

        {state === 'ready' && (
          routes.length === 0 ? (
            <p className="ar-state" role="status"><RouteIcon size={28} aria-hidden="true" />{t('routesView.noRoutes')}</p>
          ) : (
            <div role="list">
              {routes.map((r) => {
                const meta: string[] = [];
                if (typeof r.distance_meters === 'number') meta.push(t('routesView.distanceMeters', { value: Math.round(r.distance_meters) }));
                if (typeof r.estimated_time_seconds === 'number') meta.push(t('routesView.estTime', { minutes: Math.max(1, Math.round(r.estimated_time_seconds / 60)) }));
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="listitem"
                    className="ar-topic-row"
                    onClick={onGoAudio}
                    aria-label={`${t('routesView.openInAudio')}: ${r.accessibility_notes ?? t('routesView.accessibleRoute')}`}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{r.accessibility_notes ?? t('routesView.accessibleRoute')}</div>
                      {meta.length > 0 && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{meta.join(' · ')}</div>}
                      <span className="ar-badge ar-badge-green" style={{ marginTop: '0.3rem' }}>♿ {t('routesView.accessibleRoute')}</span>
                    </div>
                    <ChevronRight size={16} style={{ color: '#9ca3af' }} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}
