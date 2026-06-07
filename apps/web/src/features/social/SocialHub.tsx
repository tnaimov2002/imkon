import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, HandHeart, Heart, Scale, MessageSquare, AlertCircle } from 'lucide-react';
import { fetchVolunteerStats, getSocialErrorMessage, type VolunteerStats } from './socialApi';
import './social.css';

interface Props {
  onNavigate: (module: string) => void;
}

const MODULES = [
  { id: 'volunteer', icon: HandHeart, iconClass: 'soc-module-card__icon--volunteer' },
  { id: 'campaigns', icon: Heart, iconClass: 'soc-module-card__icon--campaigns' },
  { id: 'legal', icon: Scale, iconClass: 'soc-module-card__icon--legal' },
  { id: 'forum', icon: MessageSquare, iconClass: 'soc-module-card__icon--forum' },
] as const;

type LoadState = 'loading' | 'ready' | 'error';

export function SocialHub({ onNavigate }: Props) {
  const { t } = useTranslation('social');
  const [stats, setStats] = useState<VolunteerStats | null>(null);
  const [state, setState] = useState<LoadState>('loading');

  const loadStats = useCallback(() => {
    setState('loading');
    fetchVolunteerStats()
      .then((s) => {
        setStats(s);
        setState('ready');
      })
      .catch((err) => {
        // Honest failure: surface an error indicator, never silent zeros.
        console.error('fetchVolunteerStats failed:', getSocialErrorMessage(err));
        setState('error');
      });
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const isReady = state === 'ready' && stats !== null;

  return (
    <div className="soc-hub">
      <div className="soc-hub__header">
        <div className="soc-hub__icon">
          <Users aria-hidden="true" />
        </div>
        <h1 className="soc-hub__title">{t('hub.title')}</h1>
        <p className="soc-hub__subtitle">{t('hub.subtitle')}</p>
      </div>

      <div className="soc-hub__grid">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              className="soc-card-button soc-module-card"
              onClick={() => onNavigate(m.id)}
            >
              <span className={`soc-module-card__icon ${m.iconClass}`}>
                <Icon aria-hidden="true" />
              </span>
              <span className="soc-module-card__title">{t(`hub.modules.${m.id}.title`)}</span>
              <span className="soc-module-card__desc">{t(`hub.modules.${m.id}.desc`)}</span>
              {m.id === 'volunteer' && isReady && stats!.activeVolunteers > 0 && (
                <span className="soc-module-card__stats">
                  {t('hub.active_volunteers_short', { count: stats!.activeVolunteers })}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Stats bar */}
      <div className="soc-stats" style={{ marginTop: '2rem' }} aria-live="polite">
        {state === 'loading' && (
          <div className="soc-state" style={{ gridColumn: '1 / -1', padding: '1.5rem' }}>
            <div className="soc-state__spinner" aria-hidden="true" />
            <span>{t('hub.stats.loading')}</span>
          </div>
        )}

        {state === 'error' && (
          <div className="soc-state" style={{ gridColumn: '1 / -1', padding: '1.5rem' }}>
            <AlertCircle style={{ width: 32, height: 32, margin: '0 auto', color: 'var(--soc-rose-500)' }} aria-hidden="true" />
            <p className="soc-state__title">{t('hub.stats.load_error')}</p>
            <button type="button" className="soc-btn soc-btn--secondary soc-btn--sm" style={{ marginTop: '0.75rem' }} onClick={loadStats}>
              {t('common.retry')}
            </button>
          </div>
        )}

        {isReady && (
          <>
            <div className="soc-stat">
              <div className="soc-stat__value">{stats!.activeVolunteers}</div>
              <div className="soc-stat__label">{t('hub.stats.active_volunteers')}</div>
            </div>
            <div className="soc-stat">
              <div className="soc-stat__value">{stats!.completedRequests.toLocaleString()}</div>
              <div className="soc-stat__label">{t('hub.stats.completed_requests')}</div>
            </div>
            <div className="soc-stat">
              <div className="soc-stat__value">{stats!.avgRating || '—'}</div>
              <div className="soc-stat__label">{t('hub.stats.avg_rating')}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
