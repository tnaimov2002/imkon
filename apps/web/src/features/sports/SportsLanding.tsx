/**
 * SportsLanding — Dashboard overview for Sport va Fitness module
 */
import { useTranslation } from 'react-i18next';
import { Dumbbell, Users, Trophy, Timer, Target, Utensils, ChevronRight, Flame, TrendingUp, Calendar } from 'lucide-react';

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
  { key: 'discover', emoji: '🏀', icon: Target, color: '#10b981' },
  { key: 'trainers', emoji: '🏋️', icon: Users, color: '#059669' },
  { key: 'programs', emoji: '📋', icon: Dumbbell, color: '#14b8a6' },
  { key: 'routine', emoji: '📊', icon: Timer, color: '#22c55e' },
  { key: 'teams', emoji: '👥', icon: Users, color: '#0d9488' },
  { key: 'paralympic', emoji: '🏅', icon: Trophy, color: '#f59e0b' },
  { key: 'nutrition', emoji: '🥗', icon: Utensils, color: '#84cc16' },
] as const;

const TODAY_WORKOUT = [
  { name: "Yelka bo'shatish mashqi", detail: '5 daqiqa · Isitish', emoji: '🔥', done: true },
  { name: 'Qo\'l kuchi mashqi', detail: '15 daqiqa · Asosiy', emoji: '💪', done: true },
  { name: "Suzish mashqi", detail: '30 daqiqa · Kardio', emoji: '🏊', done: false },
  { name: "Cho'zilish mashqi", detail: '10 daqiqa · Sovutish', emoji: '🧘', done: false },
];

const UPCOMING_EVENTS = [
  { day: '28', month: 'Apr', title: "Moslashtirilgan basketbol o'yini", loc: 'Toshkent Sport Majmuasi' },
  { day: '5', month: 'May', title: "Paraolimpik suzish musobaqasi", loc: 'Aqua Park Toshkent' },
  { day: '12', month: 'May', title: "Nogironlar uchun yoga festivali", loc: "Yoshlar markazi" },
];

export function SportsLanding(props: Props) {
  const { t } = useTranslation('sports');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  const handlers: Record<string, () => void> = {
    discover: props.onGoDiscover,
    trainers: props.onGoTrainers,
    programs: props.onGoPrograms,
    routine: props.onGoRoutine,
    teams: props.onGoTeams,
    paralympic: props.onGoParalympic,
    nutrition: props.onGoNutrition,
  };

  return (
    <div>
      {/* Hero */}
      <div className="sp-hero" role="banner">
        <div className="sp-hero-badge">
          <Dumbbell size={14} />
          IMKON Sport va Fitness
        </div>
        <h1 className="sp-hero-title">{greeting}! 💪</h1>
        <p className="sp-hero-sub">
          Sport — hayot sifatini yaxshilashning eng kuchli vositasi. Xavfsiz va moslashtirilgan mashqlar sizni kutmoqda.
        </p>
        <div className="sp-hero-stats">
          <div className="sp-hero-stat">
            <span className="sp-streak-icon">🔥</span>
            <div><strong>12</strong> kun streak</div>
          </div>
          <div className="sp-hero-stat">
            <TrendingUp size={16} />
            <div><strong>68%</strong> progress</div>
          </div>
          <div className="sp-hero-stat">
            <Trophy size={16} />
            <div><strong>5</strong> yutuq</div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">{t('sections.quick_actions', 'Tez harakatlar')}</h2>
        </div>
        <div className="sp-activity-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {QUICK_CARDS.map(({ key, emoji, icon: Icon }) => (
            <button
              key={key}
              className="sp-activity-card"
              onClick={handlers[key]}
              aria-label={t(`nav.${key}`)}
            >
              <div className="sp-activity-emoji">{emoji}</div>
              <span className="sp-activity-name">{t(`nav.${key}`)}</span>
              <ChevronRight size={14} style={{ color: '#9ca3af' }} />
            </button>
          ))}
        </div>
      </div>

      {/* Today's Workout */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">
            <Flame size={18} style={{ display: 'inline', verticalAlign: '-3px', color: '#f97316', marginRight: '0.4rem' }} />
            {t('today_workout', "Bugungi mashqlar")}
          </h2>
          <button className="sp-section-link" onClick={props.onGoRoutine}>
            {t('view_all', "Barchasini ko'rish")} →
          </button>
        </div>
        <div className="sp-workout-list">
          {TODAY_WORKOUT.map((w, i) => (
            <div key={i} className={`sp-workout-item ${w.done ? 'completed' : ''}`}>
              <div className={`sp-workout-check ${w.done ? 'done' : ''}`}>
                {w.done && '✓'}
              </div>
              <div>
                <div className="sp-workout-name">{w.name}</div>
                <div className="sp-workout-detail">{w.detail}</div>
              </div>
              <span className="sp-workout-dur">{w.emoji}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">
            <Calendar size={18} style={{ display: 'inline', verticalAlign: '-3px', color: '#059669', marginRight: '0.4rem' }} />
            {t('upcoming_events', "Yaqin tadbirlar")}
          </h2>
        </div>
        {UPCOMING_EVENTS.map((e, i) => (
          <div key={i} className="sp-event-card" tabIndex={0} role="article">
            <div className="sp-event-date-box">
              <span className="day">{e.day}</span>
              <span className="month">{e.month}</span>
            </div>
            <div>
              <div className="sp-event-title">{e.title}</div>
              <div className="sp-event-location">📍 {e.loc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
