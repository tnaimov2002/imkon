/**
 * ParalympicPathway — guide to the Paralympic competition track.
 *
 * The previously hardcoded list of named "Paralympic athletes" with specific
 * medal claims was fabricated and has been REMOVED. We now show only the
 * factual pathway steps and the real Paralympic disciplines from our catalog
 * (sp_activities where is_paralympic = true), plus an honest note pointing to
 * the official Paralympic Committee for athlete records.
 */
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, Award, Flag, Info } from 'lucide-react';
import { useActivities } from './useSportsData';
import { localizedText } from './localized';
import { activityEmoji, SportsError, SportsEmpty, SportsSkeletonGrid } from './sportsShared';

interface Props {
  onBack: () => void;
}

const STEP_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6'] as const;

const COMMITTEE_URL = 'https://paralympic.uz';

export function ParalympicPathway({ onBack }: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { data: activities, loading, error, refetch } = useActivities();

  const paralympic = activities.filter((a) => a.is_paralympic);

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      {/* Hero */}
      <div className="sp-hero" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #b45309 50%, #f59e0b 100%)' }}>
        <div className="sp-hero-badge">
          <Award size={14} aria-hidden="true" /> {t('paralympic.badge')}
        </div>
        <h1 className="sp-hero-title">{t('paralympic.title')}</h1>
        <p className="sp-hero-sub">{t('paralympic.subtitle')}</p>
        {!loading && !error && (
          <div className="sp-hero-stats">
            <div className="sp-hero-stat">
              <Flag size={16} aria-hidden="true" />{' '}
              <div>
                <strong>{paralympic.length}</strong> {t('nav.discover')}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pathway steps (factual, no fabricated metrics) */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1.5rem' }}>
          {t('paralympic.steps_title')}
        </h2>
        <ol className="sp-pathway-steps" style={{ listStyle: 'none', margin: 0 }}>
          {STEP_KEYS.map((k, i) => (
            <li key={k} className="sp-pathway-step">
              <div className="sp-pathway-step-num">{i + 1}</div>
              <div className="sp-pathway-step-title">{t(`paralympic.steps.${k}_title`)}</div>
              <div className="sp-pathway-step-desc">{t(`paralympic.steps.${k}_desc`)}</div>
            </li>
          ))}
        </ol>
      </div>

      {/* Real Paralympic disciplines from the catalog */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>
          {t('paralympic.disciplines_title')}
        </h2>

        {loading && <SportsSkeletonGrid count={4} label={t('common.loading')} />}

        {!loading && error && (
          <SportsError
            title={t('states.error_title')}
            description={t('states.error_desc')}
            retryLabel={t('common.retry')}
            onRetry={() => void refetch()}
          />
        )}

        {!loading && !error && paralympic.length === 0 && (
          <SportsEmpty emoji="🏅" title={t('paralympic.disciplines_empty')} description={t('states.empty_desc')} />
        )}

        {!loading && !error && paralympic.length > 0 && (
          <div className="sp-activity-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
            {paralympic.map((a) => (
              <div key={a.id} className="sp-activity-card">
                <div className="sp-activity-emoji" aria-hidden="true">
                  {activityEmoji(a.slug, a.category)}
                </div>
                <div className="sp-activity-name">{localizedText(a.name, lang)}</div>
                {a.is_competitive && <span className="sp-badge paralympic">🏅 {t('discover.badge_competitive')}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Honest note — we do not fabricate athletes or medals */}
      <div
        style={{
          display: 'flex',
          gap: '0.6rem',
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          color: '#92400e',
          fontSize: '0.82rem',
          lineHeight: 1.5,
          marginBottom: '1.5rem',
        }}
      >
        <Info size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
        <span>{t('paralympic.note')}</span>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', padding: '1rem 0 2rem' }}>
        <a
          href={COMMITTEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="sp-btn sp-btn-primary"
          style={{ textDecoration: 'none' }}
        >
          <ExternalLink size={16} aria-hidden="true" /> {t('paralympic.cta')}
        </a>
      </div>
    </div>
  );
}
