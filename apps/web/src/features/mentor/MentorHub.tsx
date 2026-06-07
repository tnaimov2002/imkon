/**
 * MentorHub — AI Life Coach landing.
 *
 * Real per-user stats (streak, 7-day avg mood, goal completion) computed from
 * mh_mood_entries + public.goals via hooks. Motivation message is memoized so it
 * is stable per mount, and the quote is honestly labelled a curated tip (not AI).
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Target, Sun, BookOpen, Sparkles, ArrowRight, Flame, TrendingUp, Brain, MessageCircle } from 'lucide-react';
import { useCheckIns, useGoals, useJournal } from './useMentorData';
import { computeStreak, computeGoalStats } from './mentorApi';

interface MentorHubProps {
  onGoGoals: () => void;
  onGoCheckIn: () => void;
  onGoJournal: () => void;
  onGoInsights: () => void;
  onGoChat: () => void;
}

const MS_PER_DAY = 86_400_000;
const MOTIVATION_KEYS = ['motivation1', 'motivation2', 'motivation3', 'motivation4'] as const;
const TIP_KEYS = ['tip1', 'tip2', 'tip3', 'tip4'] as const;

function greetingKey(): 'greetingMorning' | 'greetingDay' | 'greetingEvening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'greetingMorning';
  if (hour < 18) return 'greetingDay';
  return 'greetingEvening';
}

export function MentorHub({ onGoGoals, onGoCheckIn, onGoJournal, onGoInsights, onGoChat }: MentorHubProps) {
  const { t } = useTranslation('mentor');
  const { entries: checkIns, loading: checkInsLoading } = useCheckIns();
  const { goals, loading: goalsLoading } = useGoals();
  const { entries: journal, loading: journalLoading } = useJournal();

  // Stable per mount: greeting, one motivation line and one curated tip.
  const greeting = useMemo(() => t(greetingKey()), [t]);
  const motivation = useMemo(() => {
    const key = MOTIVATION_KEYS[Math.floor(Math.random() * MOTIVATION_KEYS.length)]!;
    return t(`hub.${key}`);
  }, [t]);
  const tip = useMemo(() => {
    const key = TIP_KEYS[Math.floor(Math.random() * TIP_KEYS.length)]!;
    return t(`hub.${key}`);
  }, [t]);

  const streak = useMemo(() => computeStreak(checkIns), [checkIns]);
  const goalStats = useMemo(() => computeGoalStats(goals), [goals]);

  // 7-day average mood from real entries (null when no recent check-ins).
  const avgMood7d = useMemo(() => {
    const now = Date.now();
    const recent = checkIns.filter((e) => now - new Date(e.created_at).getTime() <= 7 * MS_PER_DAY);
    if (recent.length === 0) return null;
    const sum = recent.reduce((s, e) => s + (e.mood_score ?? 0), 0);
    return Math.round((sum / recent.length) * 10) / 10;
  }, [checkIns]);

  const goalsFooter =
    goalStats.active === 0
      ? t('hub.cardGoalsFooterEmpty')
      : t('hub.cardGoalsFooter', { count: goalStats.active });
  const journalFooter =
    journal.length === 0
      ? t('hub.cardJournalFooterEmpty')
      : t('hub.cardJournalFooter', { count: journal.length });
  const insightsFooter =
    checkIns.length === 0 ? t('hub.cardInsightsFooterEmpty') : t('hub.cardInsightsFooter');

  return (
    <div className="mentor-hub">
      {/* Hero */}
      <section className="mentor-hero" aria-labelledby="mentor-title">
        <div className="mentor-hero__content">
          <div className="mentor-hero__badge">
            <Brain className="h-4 w-4" aria-hidden="true" />
            <span>{t('hub.badge')}</span>
          </div>
          <h1 id="mentor-title" className="mentor-hero__title">
            {greeting}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="mentor-hero__subtitle">{motivation}</p>

          {/* Streak & Stats — real, honest empty states */}
          <div className="mentor-hero__stats">
            <div className="mentor-hero__stat mentor-hero__stat--streak">
              <Flame className="h-5 w-5" aria-hidden="true" />
              <div>
                {streak > 0 ? (
                  <>
                    <span className="mentor-hero__stat-value">{streak}</span>
                    <span className="mentor-hero__stat-label">{t('hub.statStreak')}</span>
                  </>
                ) : (
                  <span className="mentor-hero__stat-label">
                    {checkInsLoading ? t('common.loading') : t('hub.statStreakNone')}
                  </span>
                )}
              </div>
            </div>
            <div className="mentor-hero__stat">
              <Target className="h-5 w-5" aria-hidden="true" />
              <div>
                <span className="mentor-hero__stat-value">
                  {goalsLoading ? '—' : `${goalStats.completed}/${goalStats.total}`}
                </span>
                <span className="mentor-hero__stat-label">{t('hub.statGoals')}</span>
              </div>
            </div>
            <div className="mentor-hero__stat">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
              <div>
                {avgMood7d != null ? (
                  <>
                    <span className="mentor-hero__stat-value">{avgMood7d.toFixed(1)}</span>
                    <span className="mentor-hero__stat-label">{t('hub.statMood')}</span>
                  </>
                ) : (
                  <span className="mentor-hero__stat-label">
                    {checkInsLoading ? t('common.loading') : t('hub.statMoodNone')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="mentor-hero__art" aria-hidden="true">
          <Sparkles className="h-32 w-32" />
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mentor-quick-actions" aria-label={t('hub.checkinAction')}>
        <button className="mentor-quick-action mentor-quick-action--checkin" onClick={onGoCheckIn}>
          <Sun className="h-6 w-6" aria-hidden="true" />
          <span>{t('hub.checkinAction')}</span>
          <span className="mentor-quick-action__hint">{t('hub.checkinHint')}</span>
        </button>
        <button className="mentor-quick-action mentor-quick-action--chat" onClick={onGoChat}>
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
          <span>{t('hub.chatAction')}</span>
          <span className="mentor-quick-action__hint">{t('hub.chatHint')}</span>
        </button>
      </section>

      {/* Feature Cards */}
      <section className="mentor-features" aria-label={t('hub.badge')}>
        <div className="mentor-features__grid">
          <button className="mentor-card" onClick={onGoGoals}>
            <div className="mentor-card__icon mentor-card__icon--orange">
              <Target className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mentor-card__title">{t('hub.cardGoals')}</h2>
            <p className="mentor-card__desc">{t('hub.cardGoalsDesc')}</p>
            <div className="mentor-card__footer">
              <span>{goalsLoading ? t('common.loading') : goalsFooter}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          <button className="mentor-card" onClick={onGoJournal}>
            <div className="mentor-card__icon mentor-card__icon--indigo">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mentor-card__title">{t('hub.cardJournal')}</h2>
            <p className="mentor-card__desc">{t('hub.cardJournalDesc')}</p>
            <div className="mentor-card__footer">
              <span>{journalLoading ? t('common.loading') : journalFooter}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          <button className="mentor-card" onClick={onGoInsights}>
            <div className="mentor-card__icon mentor-card__icon--emerald">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mentor-card__title">{t('hub.cardInsights')}</h2>
            <p className="mentor-card__desc">{t('hub.cardInsightsDesc')}</p>
            <div className="mentor-card__footer">
              <span>{checkInsLoading ? t('common.loading') : insightsFooter}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          <button className="mentor-card" onClick={onGoChat}>
            <div className="mentor-card__icon mentor-card__icon--rose">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mentor-card__title">{t('hub.cardChat')}</h2>
            <p className="mentor-card__desc">{t('hub.cardChatDesc')}</p>
            <div className="mentor-card__footer">
              <span>{t('hub.cardChatFooter')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>
        </div>
      </section>

      {/* Curated tip — honestly NOT AI */}
      <section className="mentor-motivation" aria-label={t('hub.tipTitle')}>
        <div className="mentor-motivation__content">
          <div className="mentor-motivation__head">
            <Sparkles className="h-5 w-5 mentor-motivation__icon" aria-hidden="true" />
            <span className="mentor-motivation__kicker">{t('hub.tipTitle')}</span>
          </div>
          <blockquote className="mentor-motivation__quote">{tip}</blockquote>
          <cite className="mentor-motivation__author">{t('hub.tipCurated')}</cite>
        </div>
      </section>
    </div>
  );
}
