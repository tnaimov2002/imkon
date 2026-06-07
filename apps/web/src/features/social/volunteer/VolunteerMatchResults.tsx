import { useTranslation } from 'react-i18next';
import { ArrowLeft, Star, ShieldCheck, BadgeCheck, MapPin, Clock, Users, AlertCircle } from 'lucide-react';
import type { ScoredVolunteer } from '../socialApi';
import '../social.css';

interface Props {
  volunteers: ScoredVolunteer[];
  onSelect: (v: ScoredVolunteer) => void;
  onViewDetails: (v: ScoredVolunteer) => void;
  onBack: () => void;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

function Initials({ name }: { name: string }) {
  const parts = name.split(' ');
  return <>{parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase()}</>;
}

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  return (
    <span className="soc-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          style={{ width: 14, height: 14 }}
          className={i < full ? 'soc-star' : 'soc-star--empty'}
          fill={i < full ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  );
}

export function VolunteerMatchResults({ volunteers, onSelect, onViewDetails, onBack, loading, error, onRetry }: Props) {
  const { t } = useTranslation('social');

  if (loading) {
    return (
      <div className="soc-matching" aria-live="polite" aria-busy="true">
        <div className="soc-matching__anim"><Users aria-hidden="true" /></div>
        <h2 className="soc-matching__title">{t('matching.title')}</h2>
        <p className="soc-matching__desc">{t('matching.desc')}</p>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b', animation: `soc-pulse 1.5s ${i * 0.3}s infinite` }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="soc-vol-cards" aria-live="assertive">
        <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
          <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
            <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
          </button>
          <h2 className="soc-types__title">{t('matching.results_title')}</h2>
        </div>
        <div className="soc-state">
          <AlertCircle style={{ width: 48, height: 48, margin: '0 auto', color: 'var(--soc-rose-500)' }} aria-hidden="true" />
          <p className="soc-state__title">{t('matching.load_error')}</p>
          <button type="button" className="soc-btn soc-btn--secondary soc-btn--sm" style={{ marginTop: '0.75rem' }} onClick={onRetry}>
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="soc-vol-cards">
      <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
        <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
        <div>
          <h2 className="soc-types__title">{t('matching.results_title')}</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: '0.125rem' }} aria-live="polite">
            {t('matching.results_count', { count: volunteers.length })}
          </p>
        </div>
      </div>

      {volunteers.length === 0 ? (
        <div className="soc-state" aria-live="polite">
          <Users style={{ width: 48, height: 48, margin: '0 auto', color: '#d1d5db' }} aria-hidden="true" />
          <p className="soc-state__title">{t('matching.empty_title')}</p>
          <p className="soc-state__desc">{t('matching.empty_desc')}</p>
        </div>
      ) : (
        volunteers.map((v) => (
          <div key={v.id} className="soc-vol-card">
            <div className="soc-vol-card__top">
              <div className="soc-vol-card__avatar" aria-hidden="true">
                <Initials name={v.full_name} />
              </div>
              <div className="soc-vol-card__info">
                <div className="soc-vol-card__name">{v.full_name}</div>
                <div className="soc-vol-card__occupation">{v.occupation ?? t('volunteer_detail.default_occupation')}</div>
                <div className="soc-vol-card__badges">
                  {v.id_verified && (
                    <span className="soc-badge soc-badge--verified"><BadgeCheck aria-hidden="true" /> {t('volunteer_detail.verified')}</span>
                  )}
                  {v.background_check_status === 'cleared' && (
                    <span className="soc-badge soc-badge--bg-check"><ShieldCheck aria-hidden="true" /> {t('volunteer_detail.bg_checked')}</span>
                  )}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>{v.match_score}%</div>
                <div style={{ fontSize: '0.6875rem', color: '#9ca3af' }}>{t('matching.match_label')}</div>
              </div>
            </div>

            <div className="soc-vol-card__stats">
              <span className="soc-vol-card__stat">
                <Stars rating={v.rating} /> <strong>{v.rating}</strong> {t('matching.rating_reviews', { rating: '', count: v.review_count }).trim()}
              </span>
              <span className="soc-vol-card__stat">{t('matching.completed', { count: v.requests_completed })}</span>
              <span className="soc-vol-card__stat">
                <Clock style={{ width: 12, height: 12, display: 'inline' }} aria-hidden="true" /> {t('matching.response_time', { count: v.response_time_avg_minutes })}
              </span>
              {v.region && (
                <span className="soc-vol-card__stat">
                  <MapPin style={{ width: 12, height: 12, display: 'inline' }} aria-hidden="true" /> {v.district}, {v.region}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.75rem' }}>
              {v.skills.slice(0, 5).map((skill) => (
                <span key={skill} className="soc-badge soc-badge--skill">{t(`types.${skill}.label`, { defaultValue: skill })}</span>
              ))}
            </div>

            {v.match_reasons.length > 0 && (
              <div className="soc-vol-card__match">
                <strong>{t('matching.reasons_title')}</strong>{' '}
                {v.match_reasons
                  .map((r) => {
                    const value = r.key === 'skill' && typeof r.value === 'string'
                      ? t(`types.${r.value}.label`, { defaultValue: r.value })
                      : r.value;
                    return t(`matching.reason.${r.key}`, { value, defaultValue: t('matching.reason.default') });
                  })
                  .join('. ')}
              </div>
            )}

            <div className="soc-vol-card__actions">
              <button
                type="button"
                className="soc-btn soc-btn--primary soc-btn--sm"
                onClick={() => onSelect(v)}
                style={{ flex: 1 }}
              >
                {t('matching.select')}
              </button>
              <button
                type="button"
                className="soc-btn soc-btn--secondary soc-btn--sm"
                onClick={() => onViewDetails(v)}
              >
                {t('matching.details')}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
