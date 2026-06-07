import { useTranslation } from 'react-i18next';
import { Heart, FileText, BarChart3, Handshake } from 'lucide-react';
import { useFoundationCampaigns, useFoundationStats } from './useFoundationData';
import { FoundationLoading, FoundationError, FoundationEmpty } from './FoundationStates';
import { formatUzs, type FoundationCampaign } from './foundationApi';
import { CATEGORY_META } from './foundationMeta';

interface Props {
  onGoPrograms: () => void;
  onGoImpact: () => void;
  onGoPartners: () => void;
  onDonate: (campaign: FoundationCampaign) => void;
}

export function FoundationLanding({ onGoPrograms, onGoImpact, onGoPartners, onDonate }: Props) {
  const { t } = useTranslation('foundation');
  const { data: campaigns, state, refetch } = useFoundationCampaigns();
  const { data: stats, state: statsState } = useFoundationStats();

  const featured = campaigns.slice(0, 6);

  return (
    <div>
      <section className="fnd-hero" aria-labelledby="fnd-hero-heading">
        <div className="fnd-hero-badge">🏛️ {t('hero.badge')}</div>
        <h1 id="fnd-hero-heading" className="fnd-hero-title">{t('hero.title')}</h1>
        <p className="fnd-hero-sub">{t('hero.subtitle')}</p>
        <div className="fnd-hero-actions">
          <button type="button" className="fnd-btn fnd-hero-btn-light" onClick={onGoPrograms}>
            <Heart size={16} aria-hidden="true" /> {t('hero.cta_programs')}
          </button>
        </div>
      </section>

      {/* Headline stats — all derived from real rows, with honest states */}
      <section aria-labelledby="fnd-stats-heading" className="fnd-section">
        <h2 id="fnd-stats-heading" className="fnd-section-title">📊 {t('stats.title')}</h2>
        {statsState === 'loading' ? (
          <FoundationLoading label={t('stats.loading')} />
        ) : statsState === 'error' || !stats ? (
          <p className="fnd-state__hint">{t('stats.unavailable')}</p>
        ) : (
          <div className="fnd-stat-grid">
            <StatTile
              value={stats.donationsTotalUzs !== null ? `${formatUzs(stats.donationsTotalUzs)} so'm` : t('stats.no_value')}
              label={t('stats.donations_total')}
            />
            <StatTile value={`${formatUzs(stats.raisedAcrossCampaignsUzs)} so'm`} label={t('stats.raised_campaigns')} />
            <StatTile value={String(stats.activeCampaigns)} label={t('stats.active_campaigns')} />
            <StatTile value={String(stats.totalDonors)} label={t('stats.total_donors')} />
          </div>
        )}
      </section>

      {/* Live campaigns/programs */}
      <section aria-labelledby="fnd-progs-heading" className="fnd-section">
        <h2 id="fnd-progs-heading" className="fnd-section-title">🎯 {t('landing.programs_title')}</h2>
        <div aria-live="polite">
          {state === 'loading' ? (
            <FoundationLoading label={t('landing.loading')} />
          ) : state === 'error' ? (
            <FoundationError title={t('landing.load_error')} retryLabel={t('common.retry')} onRetry={refetch} />
          ) : featured.length === 0 ? (
            <FoundationEmpty title={t('landing.empty')} hint={t('landing.empty_hint')} />
          ) : (
            <div className="fnd-card-grid">
              {featured.map((c) => {
                const meta = CATEGORY_META[c.category];
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="fnd-card fnd-card--button"
                    onClick={() => onDonate(c)}
                    aria-label={t('landing.card_aria', { title: c.title, pct: Math.round(c.progress_pct) })}
                  >
                    <div className="fnd-card__head" aria-hidden="true">{meta?.emoji ?? '💝'}</div>
                    <div className="fnd-card__body">
                      <div className="fnd-card__title">{c.title}</div>
                      <div className="fnd-card__meta">
                        {formatUzs(c.raised_amount_uzs)} / {formatUzs(c.goal_amount_uzs)} so'm
                      </div>
                      <div
                        className="fnd-progress"
                        role="progressbar"
                        aria-valuenow={Math.round(c.progress_pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={t('landing.progress_aria', { pct: Math.round(c.progress_pct) })}
                      >
                        <div className="fnd-progress__bar" style={{ width: `${Math.min(c.progress_pct, 100)}%` }} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="fnd-section-foot">
          <button type="button" className="fnd-btn fnd-btn-outline" onClick={onGoPrograms}>
            {t('landing.view_all_programs')}
          </button>
        </div>
      </section>

      {/* Secondary navigation */}
      <section aria-labelledby="fnd-more-heading" className="fnd-section">
        <h2 id="fnd-more-heading" className="fnd-section-title">🧭 {t('landing.more_title')}</h2>
        <div className="fnd-nav-grid">
          <button type="button" className="fnd-btn fnd-btn-outline fnd-nav-btn" onClick={onGoImpact}>
            <BarChart3 size={18} aria-hidden="true" /> {t('nav.impact')}
          </button>
          <button type="button" className="fnd-btn fnd-btn-outline fnd-nav-btn" onClick={onGoPartners}>
            <Handshake size={18} aria-hidden="true" /> {t('nav.partners')}
          </button>
          <button type="button" className="fnd-btn fnd-btn-outline fnd-nav-btn" onClick={onGoPrograms}>
            <FileText size={18} aria-hidden="true" /> {t('nav.grants')}
          </button>
        </div>
      </section>
    </div>
  );
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="fnd-stat-tile">
      <div className="fnd-stat-tile__value">{value}</div>
      <div className="fnd-stat-tile__label">{label}</div>
    </div>
  );
}
