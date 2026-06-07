/**
 * MyRoutineDashboard — personal fitness hub derived from real workout sessions
 * and program enrollments. Honest empty state ("start your first workout"),
 * real log/delete CRUD, and an accessible weekly chart (text alternative).
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  TrendingUp,
  Plus,
  Trash2,
  Dumbbell,
  CalendarDays,
} from 'lucide-react';
import { Dialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  useMyWorkouts,
  useMyPrograms,
  useActivities,
  useRoutineStats,
} from './useSportsData';
import { logWorkout, deleteWorkout, type WorkoutSessionRow } from './sportsApi';
import { localizedText } from './localized';
import { activityEmoji, SportsError, SportsEmpty } from './sportsShared';

interface Props {
  onBack: () => void;
}

export function MyRoutineDashboard({ onBack }: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { user } = useAuth();

  const { data: workouts, loading, error, refetch } = useMyWorkouts();
  const { data: myPrograms } = useMyPrograms();
  const { data: activities } = useActivities();
  const stats = useRoutineStats(workouts);

  const [logOpen, setLogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WorkoutSessionRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Log form state
  const [activityId, setActivityId] = useState<string>('');
  const [duration, setDuration] = useState<string>('30');
  const [effort, setEffort] = useState<string>('5');
  const [notes, setNotes] = useState<string>('');

  const activityName = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of activities) map.set(a.id, localizedText(a.name, lang));
    return map;
  }, [activities, lang]);

  const maxMin = Math.max(1, ...stats.weekly.map((w) => w.minutes));

  const chartSummary = stats.weekly
    .map((w) => t('routine.chart_week', { n: w.label, minutes: w.minutes }))
    .join('; ');

  function resetForm() {
    setActivityId('');
    setDuration('30');
    setEffort('5');
    setNotes('');
  }

  async function handleLog() {
    if (!user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    const dur = parseInt(duration, 10);
    if (!Number.isFinite(dur) || dur <= 0) {
      toast.error(t('routine.log_error'));
      return;
    }
    setSubmitting(true);
    const res = await logWorkout({
      user_id: user.id,
      duration_minutes: dur,
      ...(activityId ? { activity_id: activityId } : {}),
      ...(effort ? { perceived_effort: parseInt(effort, 10) } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(t('routine.log_error'), res.error ? { description: res.error } : undefined);
      return;
    }
    toast.success(t('routine.log_success'));
    setLogOpen(false);
    resetForm();
    void refetch();
  }

  async function handleDelete() {
    if (!deleteTarget || !user?.id) return;
    setSubmitting(true);
    const res = await deleteWorkout(deleteTarget.id, user.id);
    setSubmitting(false);
    if (!res.data) {
      toast.error(t('routine.delete_error'), res.error ? { description: res.error } : undefined);
      return;
    }
    toast.success(t('routine.delete_success'));
    setDeleteTarget(null);
    void refetch();
  }

  const back = (
    <button className="sp-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  const heading = (
    <>
      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        {t('routine.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{t('routine.subtitle')}</p>
    </>
  );

  // Guest: honest sign-in prompt.
  if (!user?.id) {
    return (
      <div>
        {back}
        {heading}
        <SportsEmpty emoji="🔒" title={t('routine.guest_title')} description={t('routine.guest_desc')} />
      </div>
    );
  }

  if (error && !loading) {
    return (
      <div>
        {back}
        {heading}
        <SportsError
          title={t('states.error_title')}
          description={t('states.error_desc')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div>
      {back}
      {heading}

      {/* Stats overview (real, derived from sessions) */}
      <div className="sp-routine-grid" aria-busy={loading}>
        <RoutineStat color="green" icon="🔥" value={String(stats.streakDays)} label={t('routine.stats.streak')} />
        <RoutineStat color="blue" icon="⏱️" value={String(stats.totalMinutes)} label={t('routine.stats.minutes')} />
        <RoutineStat color="amber" icon="🏋️" value={String(stats.totalSessions)} label={t('routine.stats.sessions')} />
        <RoutineStat
          color="rose"
          icon="📅"
          value={String(stats.activeDays)}
          label={t('routine.stats.active_days')}
        />
      </div>

      {/* Weekly chart with accessible text alternative + aria-live */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">
            <TrendingUp
              size={18}
              aria-hidden="true"
              style={{ display: 'inline', verticalAlign: '-3px', marginRight: '0.4rem', color: '#047857' }}
            />
            {t('routine.chart_title')}
          </h2>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #e5e7eb' }}>
          <div
            role="img"
            aria-label={t('routine.chart_alt', { summary: chartSummary })}
            style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '120px' }}
          >
            {stats.weekly.map((w, i) => (
              <div
                key={i}
                aria-hidden="true"
                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}
              >
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#047857' }}>{w.minutes}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '40px',
                    height: `${(w.minutes / maxMin) * 100}%`,
                    background:
                      i === stats.weekly.length - 1
                        ? 'linear-gradient(180deg, #22c55e, #059669)'
                        : '#a7f3d0',
                    borderRadius: '8px',
                    transition: 'height 0.5s',
                    minHeight: '6px',
                  }}
                />
                <span style={{ fontSize: '0.6rem', color: '#6b7280' }}>{w.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My enrolled programs */}
      {myPrograms.length > 0 && (
        <div className="sp-section">
          <div className="sp-section-header">
            <h2 className="sp-section-title">
              <Dumbbell
                size={18}
                aria-hidden="true"
                style={{ display: 'inline', verticalAlign: '-3px', marginRight: '0.4rem', color: '#047857' }}
              />
              {t('routine.my_programs')}
            </h2>
          </div>
          <div className="sp-workout-list">
            {myPrograms.map((up) => (
              <div key={up.id} className="sp-workout-item">
                <div className="sp-workout-check done" aria-hidden="true">
                  ✓
                </div>
                <div>
                  <div className="sp-workout-name">{t('routine.week_of', { current: up.current_week ?? 1 })}</div>
                  <div className="sp-workout-detail">
                    {up.completed_at ? t('routine.completed') : t('routine.in_progress')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent workouts list / honest empty state */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">
            <CalendarDays
              size={18}
              aria-hidden="true"
              style={{ display: 'inline', verticalAlign: '-3px', marginRight: '0.4rem', color: '#047857' }}
            />
            {t('routine.recent_workouts')}
          </h2>
        </div>

        <div aria-live="polite">
          {!loading && workouts.length === 0 ? (
            <SportsEmpty
              emoji="🏃"
              title={t('routine.empty_title')}
              description={t('routine.empty_desc')}
              action={
                <button type="button" className="sp-btn sp-btn-primary" onClick={() => setLogOpen(true)}>
                  <Plus size={16} aria-hidden="true" /> {t('routine.log_workout')}
                </button>
              }
            />
          ) : (
            <div className="sp-workout-list">
              {workouts.map((w) => {
                const when = w.started_at ?? w.created_at;
                const dateStr = when
                  ? new Intl.DateTimeFormat(
                      lang.startsWith('ru') ? 'ru-RU' : lang.startsWith('en') ? 'en-US' : 'uz-UZ',
                      { day: 'numeric', month: 'short' },
                    ).format(new Date(when))
                  : '';
                const aName = w.activity_id ? activityName.get(w.activity_id) : null;
                return (
                  <div key={w.id} className="sp-workout-item">
                    <div className="sp-workout-check done" aria-hidden="true">
                      {w.activity_id ? activityEmoji(null, null) : '💪'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="sp-workout-name">{aName ?? t('routine.log_activity_none')}</div>
                      <div className="sp-workout-detail">
                        {dateStr}
                        {w.perceived_effort != null && ` · ${t('routine.effort_label', { value: w.perceived_effort })}`}
                      </div>
                    </div>
                    <span className="sp-workout-dur">{t('routine.duration_min', { count: w.duration_minutes ?? 0 })}</span>
                    <button
                      type="button"
                      className="sp-icon-btn"
                      aria-label={`${t('routine.delete_workout')} — ${aName ?? t('routine.log_activity_none')}`}
                      onClick={() => setDeleteTarget(w)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {workouts.length > 0 && (
        <button type="button" className="sp-btn sp-btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setLogOpen(true)}>
          <Plus size={16} aria-hidden="true" /> {t('routine.log_workout')}
        </button>
      )}

      {/* Log workout dialog */}
      <Dialog
        isOpen={logOpen}
        onClose={() => !submitting && setLogOpen(false)}
        title={t('routine.log_dialog_title')}
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLog();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <label className="sp-field">
            <span className="sp-field-label">{t('routine.log_activity')}</span>
            <select className="sp-field-input" value={activityId} onChange={(e) => setActivityId(e.target.value)}>
              <option value="">{t('routine.log_activity_none')}</option>
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {localizedText(a.name, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className="sp-field">
            <span className="sp-field-label">{t('routine.log_duration')}</span>
            <input
              className="sp-field-input"
              type="number"
              min={1}
              max={600}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </label>

          <label className="sp-field">
            <span className="sp-field-label">{t('routine.log_effort')}</span>
            <input
              className="sp-field-input"
              type="number"
              min={1}
              max={10}
              value={effort}
              onChange={(e) => setEffort(e.target.value)}
            />
          </label>

          <label className="sp-field">
            <span className="sp-field-label">{t('routine.log_notes')}</span>
            <textarea
              className="sp-field-input"
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="sp-btn sp-btn-outline" onClick={() => setLogOpen(false)} disabled={submitting}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="sp-btn sp-btn-primary" disabled={submitting}>
              {t('routine.log_submit')}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog
        isOpen={deleteTarget !== null}
        onClose={() => !submitting && setDeleteTarget(null)}
        title={t('routine.delete_confirm_title')}
        description={t('routine.delete_confirm_desc')}
        size="sm"
      >
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="sp-btn sp-btn-outline" onClick={() => setDeleteTarget(null)} disabled={submitting}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="sp-btn sp-btn-danger"
            onClick={() => void handleDelete()}
            disabled={submitting}
          >
            <Trash2 size={16} aria-hidden="true" /> {t('routine.delete_workout')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}

function RoutineStat({
  color,
  icon,
  value,
  label,
}: {
  color: string;
  icon: string;
  value: string;
  label: string;
}) {
  return (
    <div className="sp-routine-stat">
      <div className={`sp-routine-stat-icon ${color}`} aria-hidden="true">
        {icon}
      </div>
      <div>
        <div className="sp-routine-stat-val">{value}</div>
        <div className="sp-routine-stat-label">{label}</div>
      </div>
    </div>
  );
}
