import { useTranslation } from 'react-i18next';
import { ArrowLeft, Info } from 'lucide-react';
import { useFoundationCampaigns, useFoundationStats } from './useFoundationData';
import { FoundationLoading, FoundationError, FoundationEmpty } from './FoundationStates';
import { formatUzs } from './foundationApi';
import { CATEGORY_META } from './foundationMeta';

interface Props {
  onBack: () => void;
}

export function FoundationImpact({ onBack }: Props) {
  const { t } = useTranslation('foundation');
  const { data: stats, state: statsState } = useFoundationStats();
  const { data: campaigns, state, refetch } = useFoundationCampaigns();

  // Real allocation: sum raised per category from live campaigns.
  const totalRaised = campaigns.reduce((s, c) => s + c.raised_amount_uzs, 0);
  const byCategory = Object.entries(
    campaigns.reduce<Record<string, number>>((acc, c) => {
      acc[c.category] = (acc[c.category] ?? 0) + c.raised_amount_uzs;
      return acc;
    }, {}),
  )
    .map(([cat, amount]) => ({
      cat,
      amount,
      pct: totalRaised > 0 ? Math.round((amount / totalRaised) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div>
      <button type="button" className="fnd-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="fnd-page-title">📊 {t('impact.title')}</h1>
      <p className="fnd-page-sub">{t('impact.subtitle')}</p>

      {/* Headline metrics (real) */}
      <section aria-labelledby="fnd-impact-metrics" className="fnd-section">
        <h2 id="fnd-impact-metrics" className="fnd-section-title">📈 {t('impact.metrics_title')}</h2>
        {statsState === 'loading' ? (
          <FoundationLoading label={t('stats.loading')} />
        ) : statsState === 'error' || !stats ? (
          <p className="fnd-state__hint">{t('stats.unavailable')}</p>
        ) : (
          <div className="fnd-stat-grid">
            <div className="fnd-stat-tile">
              <div className="fnd-stat-tile__value">
                {stats.donationsTotalUzs !== null ? `${formatUzs(stats.donationsTotalUzs)} so'm` : t('stats.no_value')}
              </div>
              <div className="fnd-stat-tile__label">{t('stats.donations_total')}</div>
            </div>
            <div className="fnd-stat-tile">
              <div className="fnd-stat-tile__value">{`${formatUzs(stats.raisedAcrossCampaignsUzs)} so'm`}</div>
              <div className="fnd-stat-tile__label">{t('stats.raised_campaigns')}</div>
            </div>
            <div className="fnd-stat-tile">
              <div className="fnd-stat-tile__value">{String(stats.activeCampaigns)}</div>
              <div className="fnd-stat-tile__label">{t('stats.active_campaigns')}</div>
            </div>
            <div className="fnd-stat-tile">
              <div className="fnd-stat-tile__value">{String(stats.totalDonors)}</div>
              <div className="fnd-stat-tile__label">{t('stats.total_donors')}</div>
            </div>
          </div>
        )}
      </section>

      {/* Real allocation by category */}
      <section aria-labelledby="fnd-impact-alloc" className="fnd-section">
        <h2 id="fnd-impact-alloc" className="fnd-section-title">🧮 {t('impact.allocation_title')}</h2>
        <div aria-live="polite">
          {state === 'loading' ? (
            <FoundationLoading label={t('impact.loading')} />
          ) : state === 'error' ? (
            <FoundationError title={t('impact.load_error')} retryLabel={t('common.retry')} onRetry={refetch} />
          ) : byCategory.length === 0 ? (
            <FoundationEmpty title={t('impact.allocation_empty')} />
          ) : (
            <div>
              {byCategory.map((row) => {
                const meta = CATEGORY_META[row.cat];
                return (
                  <div key={row.cat} className="fnd-alloc-row">
                    <div className="fnd-alloc-row__head">
                      <span className="fnd-alloc-row__name">
                        <span aria-hidden="true">{meta?.emoji} </span>{t(`category.${row.cat}`, { defaultValue: row.cat })}
                      </span>
                      <span className="fnd-muted">{formatUzs(row.amount)} so'm ({row.pct}%)</span>
                    </div>
                    <div
                      className="fnd-progress"
                      role="progressbar"
                      aria-valuenow={row.pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={t('impact.allocation_aria', {
                        category: t(`category.${row.cat}`, { defaultValue: row.cat }),
                        pct: row.pct,
                      })}
                    >
                      <div className="fnd-progress__bar" style={{ width: `${row.pct}%`, background: meta?.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Honest annual report state — no fake download */}
      <section aria-labelledby="fnd-impact-report" className="fnd-section">
        <h2 id="fnd-impact-report" className="fnd-section-title">📄 {t('impact.report_title')}</h2>
        <div className="fnd-notice">
          <Info size={18} aria-hidden="true" />
          <p>{t('impact.report_pending')}</p>
        </div>
      </section>
    </div>
  );
}
