/**
 * SportsLanding — dashboard overview for the Sport va Fitness module.
 *
 * Hero stats are derived from the user's REAL workout sessions (zero/honest
 * when none, not fabricated). Upcoming events come from sp_events. The earlier
 * hardcoded "12 day streak / 68% progress" hero and fake today's-workout list
 * were fabricated and have been removed.
 */
import { useTranslation } from 'react-i18next';
import { Dumbbell, Users, Trophy, Timer, Target, Utensils, ChevronRight, Flame, TrendingUp, Calendar } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useEvents, useMyWorkouts, useRoutineStats } from './useSportsData';
import { eventDateParts } from './sportsShared';

interface Props {
  onGoDiscover: () => void;
  onGoTrainers: () => void;
  onGoPrograms: () => void;
  onGoRoutine: () => void;
  onGoTeams: () => void;
  onGoParalympic: () => void;
  onGoNutrition: () => void;
}

const QUICK_CARDS = [
  { key: 'discover', emoji: '🏀', icon: Target },
  { key: 'trainers', emoji: '🏋️', icon: Users },
  { key: 'programs', emoji: '📋', icon: Dumbbell },
  { key: 'routine', emoji: '📊', icon: Timer },
  { key: 'teams', emoji: '👥', icon: Users },
  { key: 'paralympic', emoji: '🏅', icon: Trophy },
  { key: 'nutrition', emoji: '🥗', icon: Utensils },
] as const;

export function SportsLanding(props: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { user } = useAuth();

  const { data: workouts } = useMyWorkouts();
  const stats = useRoutineStats(workouts);
  const { data: events, loading: eventsLoading } = useEvents();

  const hour = new Date().getHours();
  const greetingKey = hour < 12 ? 'hero.morning' : hour < 18 ? 'hero.afternoon' : 'hero.evening';

  const handlers: Record<string, () => void> = {
    discover: props.onGoDiscover,
    trainers: props.onGoTrainers,
    programs: props.onGoPrograms,
    routine: props.onGoRoutine,
    teams: props.onGoTeams,
    paralympic: props.onGoParalympic,
    nutrition: props.onGoNutrition,
  };

  const upcoming = events.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <div className="sp-hero" role="banner">
        <div className="sp-hero-badge">
          <Dumbbell size={14} aria-hidden="true" />
          {t('hero.badge')}
        </div>
        <h1 className="sp-hero-title">{t(greetingKey)} 💪</h1>
        <p className="sp-hero-sub">{t('hero.subtitle')}</p>

        {user?.id ? (
          <div className="sp-hero-stats">
            <div className="sp-hero-stat">
              <span className="sp-streak-icon" aria-hidden="true">
                🔥
              </span>
              <div>
                <strong>{stats.streakDays}</strong> {t('hero.stat_streak')}
              </div>
            </div>
            <div className="sp-hero-stat">
              <TrendingUp size={16} aria-hidden="true" />
              <div>
                <strong>{stats.totalSessions}</strong> {t('hero.stat_sessions')}
              </div>
            </div>
            <div className="sp-hero-stat">
              <Timer size={16} aria-hidden="true" />
              <div>
                <strong>{stats.totalMinutes}</strong> {t('hero.stat_minutes')}
              </div>
            </div>
          </div>
        ) : (
          <p className="sp-hero-sub" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
            {t('landing.guest_note')}
          </p>
        )}
      </div>

      {/* Quick Actions Grid */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">{t('sections.quick_actions')}</h2>
        </div>
        <div className="sp-activity-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {QUICK_CARDS.map(({ key, emoji }) => (
            <button key={key} type="button" className="sp-activity-card" onClick={handlers[key]} aria-label={t(`nav.${key}`)}>
              <div className="sp-activity-emoji" aria-hidden="true">
                {emoji}
              </div>
              <span className="sp-activity-name">{t(`nav.${key}`)}</span>
              <ChevronRight size={14} aria-hidden="true" style={{ color: '#6b7280' }} />
            </button>
          ))}
        </div>
      </div>

      {/* Personal routine shortcut (only when signed in) */}
      {user?.id && (
        <div className="sp-section">
          <div className="sp-section-header">
            <h2 className="sp-section-title">
              <Flame size={18} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-3px', color: '#ea580c', marginRight: '0.4rem' }} />
              {t('today_workout')}
            </h2>
            <button type="button" className="sp-section-link" onClick={props.onGoRoutine}>
              {t('view_all')} →
            </button>
          </div>
          <button type="button" className="sp-btn sp-btn-outline" style={{ width: '100%' }} onClick={props.onGoRoutine}>
            {t('landing.routine_cta')}
          </button>
        </div>
      )}

      {/* Upcoming Events (real) */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">
            <Calendar size={18} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-3px', color: '#047857', marginRight: '0.4rem' }} />
            {t('upcoming_events')}
          </h2>
        </div>

        {eventsLoading ? (
          <div className="sp-workout-list" aria-busy="true">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="sp-skeleton-row" aria-hidden="true" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <p className="sp-empty-desc" style={{ textAlign: 'left' }}>
            {t('landing.events_empty')}
          </p>
        ) : (
          upcoming.map((e) => {
            const { day, month } = eventDateParts(e.start_at, lang);
            return (
              <div key={e.id} className="sp-event-card">
                <div className="sp-event-date-box" aria-hidden="true">
                  <span className="day">{day}</span>
                  <span className="month">{month}</span>
                </div>
                <div>
                  <div className="sp-event-title">{e.name}</div>
                  <div className="sp-event-location">📍 {e.location}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
