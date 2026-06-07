/**
 * MentorInsights — Honest wellbeing analysis.
 *
 * Trends are computed from the user's real check-ins (mh_mood_entries); when
 * there is not enough data the screen says so instead of inventing numbers. The
 * "tips" section is explicitly labelled curated general advice (NOT personalized
 * AI). Goal progress reflects real public.goals. For tailored coaching the user
 * is pointed at the real Mentor AI chat.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, TrendingUp, TrendingDown, Minus, Target, BarChart3, MessageCircle, Lightbulb,
} from 'lucide-react';
import { useCheckIns, useGoals } from './useMentorData';
import { computeWellnessTrends, computeGoalStats, type WellnessTrend } from './mentorApi';

interface MentorInsightsProps {
  onBack: () => void;
  onGoChat: () => void;
}

const AREA_EMOJI: Record<WellnessTrend['area'], string> = {
  mood: '😊', energy: '⚡', sleep: '🌙', social: '🤝', pain: '🩹', nutrition: '🍎',
};
const TIP_KEYS = ['tip1', 'tip2', 'tip3', 'tip4'] as const;
const MAX_TREND = 5;

export function MentorInsights({ onBack, onGoChat }: MentorInsightsProps) {
  const { t } = useTranslation('mentor');
  const { entries, loading: checkInsLoading, error: checkInsError } = useCheckIns();
  const { goals, loading: goalsLoading, error: goalsError } = useGoals();

  const trends = useMemo(() => computeWellnessTrends(entries), [entries]);
  const goalStats = useMemo(() => computeGoalStats(goals), [goals]);

  const areaLabel = (area: WellnessTrend['area']) =>
    t(`insights.area${area.charAt(0).toUpperCase()}${area.slice(1)}`);

  return (
    <div className="mentor-insights">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="mentor-section-header__text">
          <h1 className="mentor-section-title">{t('insights.title')}</h1>
          <p className="mentor-section-subtitle">{t('insights.subtitle')}</p>
        </div>
      </div>

      {/* Wellness Trends — real, with honest empty/error/loading */}
      <section className="mentor-insights__trends" aria-labelledby="insights-trends-title">
        <h2 id="insights-trends-title" className="mentor-insights__section-title">
          <BarChart3 className="h-5 w-5" aria-hidden="true" /> {t('insights.trendsTitle')}
        </h2>
        {checkInsLoading ? (
          <div className="mentor-trends-grid" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mentor-trend-card mentor-skeleton-card" />
            ))}
          </div>
        ) : checkInsError ? (
          <p className="mentor-state mentor-state--error" role="alert">{t('insights.trendsError')}</p>
        ) : trends.length === 0 ? (
          <p className="mentor-state mentor-state--empty">{t('insights.trendsEmpty')}</p>
        ) : (
          <div className="mentor-trends-grid">
            {trends.map((tr) => {
              const TrendIcon = tr.trend === 'up' ? TrendingUp : tr.trend === 'down' ? TrendingDown : Minus;
              const trendColor = tr.trend === 'up' ? '#16a34a' : tr.trend === 'down' ? '#ef4444' : '#6b7280';
              const trendLabel = tr.trend === 'up' ? t('insights.trendUp') : tr.trend === 'down' ? t('insights.trendDown') : t('insights.trendStable');
              return (
                <div key={tr.area} className="mentor-trend-card">
                  <span className="mentor-trend-card__emoji" aria-hidden="true">{AREA_EMOJI[tr.area]}</span>
                  <span className="mentor-trend-card__area">{areaLabel(tr.area)}</span>
                  <div className="mentor-trend-card__values">
                    <span className="mentor-trend-card__current">{tr.current.toFixed(1)}</span>
                    <TrendIcon className="h-4 w-4" style={{ color: trendColor }} aria-hidden="true" />
                  </div>
                  <span className="mentor-trend-card__trend-label" style={{ color: trendColor }}>{trendLabel}</span>
                  <div className="mentor-trend-card__bar" aria-hidden="true">
                    <div
                      className="mentor-trend-card__bar-fill"
                      style={{ width: `${Math.min(100, (tr.current / MAX_TREND) * 100)}%`, backgroundColor: trendColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Goal progress — real */}
      <section className="mentor-insights__goals" aria-labelledby="insights-goals-title">
        <h2 id="insights-goals-title" className="mentor-insights__section-title">
          <Target className="h-5 w-5" aria-hidden="true" /> {t('insights.goalsTitle')}
        </h2>
        {goalsLoading ? (
          <div className="mentor-trend-card mentor-skeleton-card" aria-hidden="true" />
        ) : goalsError ? (
          <p className="mentor-state mentor-state--error" role="alert">{t('goals.error')}</p>
        ) : goalStats.total === 0 ? (
          <p className="mentor-state mentor-state--empty">{t('insights.goalsEmpty')}</p>
        ) : (
          <div className="mentor-goal-progress-summary">
            <p className="mentor-goal-progress-summary__text">
              {t('insights.goalsSummary', { completed: goalStats.completed, total: goalStats.total })}
            </p>
            {goalStats.averageProgress != null && (
              <div className="mentor-goal-progress-summary__bar" aria-hidden="true">
                <div className="mentor-goal-progress-summary__fill" style={{ width: `${goalStats.averageProgress}%` }} />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Curated tips — explicitly NOT personalized AI */}
      <section className="mentor-insights__cards" aria-labelledby="insights-tips-title">
        <h2 id="insights-tips-title" className="mentor-insights__section-title">
          <Lightbulb className="h-5 w-5" aria-hidden="true" /> {t('insights.tipsTitle')}
        </h2>
        <p className="mentor-insights__note">{t('insights.tipsNote')}</p>
        <div className="mentor-insights-list">
          {TIP_KEYS.map((key, i) => (
            <div key={key} className="mentor-insight-card mentor-insight-card--curated">
              <div className="mentor-insight-card__header">
                <span className="mentor-insight-card__emoji" aria-hidden="true">💡</span>
                <div>
                  <h3 className="mentor-insight-card__title">{t(`insights.tip${i + 1}Title`)}</h3>
                  <span className="mentor-insight-card__badge">{t('hub.tipCurated')}</span>
                </div>
              </div>
              <p className="mentor-insight-card__desc">{t(`insights.tip${i + 1}Desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real AI entry point */}
      <section className="mentor-insights__chat-cta">
        <button className="mentor-btn mentor-btn--primary mentor-btn--full" onClick={onGoChat}>
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> {t('insights.openChat')}
        </button>
      </section>
    </div>
  );
}
