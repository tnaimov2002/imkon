/**
 * Dashboard widget components.
 *
 * Every data-bearing widget fetches real per-user / platform data via
 * dashboardApi and renders explicit skeleton / error / empty states. There is
 * no fabricated fallback data. Static-by-nature widgets (mentor quote) are
 * clearly labelled as such; the former fake weather widget is now an honest
 * "no live data" state.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CloudOff } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import { WidgetSkeleton, WidgetError, WidgetEmpty } from './WidgetState';
import {
  fetchEnrollments,
  fetchJobsSummary,
  fetchPlatformStats,
  fetchRecentMoods,
  fetchSportsSummary,
  fetchRecentNotifications,
  fetchUpcomingEvents,
  type Enrollment,
  type JobsSummary,
  type PlatformStats,
  type MoodEntry,
  type SportsSummary,
  type DashboardNotification,
  type DashboardEvent,
} from './dashboardApi';
import { localeFor, formatShortDate, formatRelativeTime } from './locale';

/* ── Generic async loader hook for a single widget ── */

type Status = 'loading' | 'error' | 'ready';

function useWidgetData<T>(loader: () => Promise<T>): {
  status: Status;
  data: T | null;
  error: string | null;
  reload: () => void;
} {
  const [status, setStatus] = useState<Status>('loading');
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(() => {
    let active = true;
    setStatus('loading');
    setError(null);
    loader()
      .then((result) => {
        if (!active) return;
        setData(result);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unknown error');
        setStatus('error');
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const cleanup = run();
    return cleanup;
  }, [run]);

  return { status, data, error, reload: run };
}

/* ── Profile ── */

export function ProfileWidget() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const name = (user?.user_metadata?.full_name as string | undefined) ?? t('profile.user');
  const initial = name.trim().charAt(0).toUpperCase() || 'U';
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold" aria-hidden="true">
        {initial}
      </div>
      <div>
        <div className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{name}</div>
        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('profile.subtitle')}</div>
      </div>
    </div>
  );
}

const DOT_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'];

/* ── Courses ── */

export function CoursesWidget() {
  const { t } = useTranslation('dashboard');
  const { status, data, reload } = useWidgetData<Enrollment[]>(fetchEnrollments);

  if (status === 'loading') return <WidgetSkeleton rows={3} label={t('states.loading')} />;
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;
  if (!data || data.length === 0) {
    return (
      <div className="space-y-2">
        <WidgetEmpty message={t('coursesWidget.empty')} />
        <Link to="/dashboard/education" className="text-xs font-medium underline underline-offset-2 inline-flex min-h-[44px] items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded" style={{ color: 'var(--theme-primary)' }}>
          {t('coursesWidget.browse')}
        </Link>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {data.map((c, i) => {
        const pct = Math.max(0, Math.min(100, Math.round(c.progress_percentage ?? 0)));
        return (
          <li key={c.enrollment_id} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: DOT_COLORS[i % DOT_COLORS.length] }} aria-hidden="true" />
            <span className="text-xs flex-1 truncate" style={{ color: 'var(--theme-text)' }}>{c.title_uz ?? c.slug ?? t('coursesWidget.untitled')}</span>
            <span className="text-[10px] font-medium" style={{ color: 'var(--theme-primary)' }} aria-label={t('coursesWidget.progressLabel', { pct })}>{pct}%</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Jobs ── */

export function JobsWidget() {
  const { t } = useTranslation('dashboard');
  const { status, data, reload } = useWidgetData<JobsSummary>(fetchJobsSummary);

  if (status === 'loading') return <WidgetSkeleton rows={3} label={t('states.loading')} />;
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;
  const summary = data!;
  return (
    <dl className="space-y-2">
      <div className="flex justify-between">
        <dt className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('jobsWidget.newJobs')}</dt>
        <dd><Badge variant="success" size="sm">{summary.openVacancies}</Badge></dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('jobsWidget.applications')}</dt>
        <dd><Badge variant="info" size="sm">{summary.applications}</Badge></dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('jobsWidget.interviews')}</dt>
        <dd><Badge variant="warning" size="sm">{summary.interviews}</Badge></dd>
      </div>
    </dl>
  );
}

/* ── Health (next appointment — no live appointments source; honest empty) ── */

export function HealthWidget() {
  const { t } = useTranslation('dashboard');
  // There is no per-user appointments source wired for the dashboard yet, so we
  // surface an honest prompt to the health module instead of fake appointments.
  return (
    <div className="space-y-2">
      <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('healthWidget.nextAppointment')}</div>
      <WidgetEmpty message={t('healthWidget.empty')} />
      <Link to="/dashboard/health" className="text-xs font-medium underline underline-offset-2 inline-flex min-h-[44px] items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded" style={{ color: 'var(--theme-primary)' }}>
        {t('healthWidget.open')}
      </Link>
    </div>
  );
}

/* ── Mood ── */

export function MoodWidget() {
  const { t } = useTranslation('dashboard');
  const { status, data, reload } = useWidgetData<MoodEntry[]>(() => fetchRecentMoods(7));

  if (status === 'loading') return <WidgetSkeleton rows={2} label={t('states.loading')} />;
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;
  if (!data || data.length === 0) {
    return (
      <div className="space-y-2">
        <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('moodWidget.thisWeek')}</div>
        <WidgetEmpty message={t('moodWidget.empty')} />
        <Link to="/dashboard/health" className="text-xs font-medium underline underline-offset-2 inline-flex min-h-[44px] items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded" style={{ color: 'var(--theme-primary)' }}>
          {t('moodWidget.track')}
        </Link>
      </div>
    );
  }
  return (
    <div>
      <div className="text-xs mb-2" style={{ color: 'var(--theme-text-secondary)' }}>{t('moodWidget.thisWeek')}</div>
      <ul className="flex flex-wrap gap-2">
        {data.map((m) => (
          <li key={m.id} className="text-lg" title={m.mood_score != null ? t('moodWidget.scoreLabel', { score: m.mood_score }) : undefined}>
            <span aria-label={m.mood_score != null ? t('moodWidget.scoreLabel', { score: m.mood_score }) : t('moodWidget.entry')}>
              {m.mood_emoji ?? '•'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Events ── */

export function EventsWidget() {
  const { t, i18n } = useTranslation('dashboard');
  const locale = localeFor(i18n.language);
  const { status, data, reload } = useWidgetData<DashboardEvent[]>(() => fetchUpcomingEvents(3));

  if (status === 'loading') return <WidgetSkeleton rows={2} label={t('states.loading')} />;
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;
  if (!data || data.length === 0) return <WidgetEmpty message={t('eventsWidget.empty')} />;

  const icons: Record<string, string> = { technology: '💻', legal: '⚖️', cultural: '🎨', employment: '💼' };
  return (
    <ul className="space-y-2">
      {data.map((e) => (
        <li key={e.id} className="flex items-center gap-2">
          <span aria-hidden="true">{(e.category && icons[e.category]) ?? '📅'}</span>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate" style={{ color: 'var(--theme-text)' }}>{e.title}</div>
            <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{formatShortDate(e.start_time, locale)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ── Stats ── */

export function StatsWidget() {
  const { t } = useTranslation('dashboard');
  const { status, data, reload } = useWidgetData<PlatformStats>(fetchPlatformStats);

  if (status === 'loading') {
    return (
      <div className="grid grid-cols-2 gap-3" aria-live="polite">
        {Array.from({ length: 4 }).map((_, i) => (
          <WidgetSkeleton key={i} rows={1} label={t('states.loading')} />
        ))}
      </div>
    );
  }
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;

  const s = data!;
  const cells: { l: string; v: number; c: string }[] = [
    { l: t('statsWidget.courses'), v: s.courses, c: '📚' },
    { l: t('statsWidget.employed'), v: s.employed, c: '💼' },
    { l: t('statsWidget.users'), v: s.users, c: '👥' },
    { l: t('statsWidget.events'), v: s.events, c: '📅' },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {cells.map((cell) => (
        <div key={cell.l} className="text-center p-2 rounded-lg" style={{ background: 'var(--theme-surface-2, #f3f4f6)' }}>
          <div className="text-lg" aria-hidden="true">{cell.c}</div>
          <div className="text-base font-bold" style={{ color: 'var(--theme-text)' }}>{cell.v.toLocaleString()}</div>
          <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{cell.l}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Quick actions ── */

export function QuickActionsWidget() {
  const { t } = useTranslation('dashboard');
  const actions = [
    { l: t('quickActions.aiHelp'), p: '/dashboard/mentor', ic: '🤖' },
    { l: t('quickActions.course'), p: '/dashboard/education', ic: '📚' },
    { l: t('quickActions.forum'), p: '/dashboard/social', ic: '💬' },
    { l: t('quickActions.events'), p: '/dashboard/events', ic: '📅' },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {actions.map((a) => (
        <Link key={a.p} to={a.p} className="flex items-center gap-2 p-2 rounded-lg text-xs font-medium min-h-[44px] hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]" style={{ background: 'var(--theme-primary-light)', color: 'var(--theme-primary)' }}>
          <span aria-hidden="true">{a.ic}</span> {a.l}
        </Link>
      ))}
    </div>
  );
}

/* ── Mentor (static daily quote, honestly labelled) ── */

export function MentorWidget() {
  const { t } = useTranslation('dashboard');
  return (
    <figure className="space-y-2">
      <figcaption className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('mentorWidget.dailyThought')}</figcaption>
      <blockquote className="text-sm italic" style={{ color: 'var(--theme-text)' }}>{t('mentorWidget.quote')}</blockquote>
      <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{t('mentorWidget.author')}</div>
    </figure>
  );
}

/* ── Sports ── */

export function SportsWidget() {
  const { t } = useTranslation('dashboard');
  const { status, data, reload } = useWidgetData<SportsSummary>(fetchSportsSummary);

  if (status === 'loading') return <WidgetSkeleton rows={2} label={t('states.loading')} />;
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;

  const s = data!;
  const pct = s.goalPerWeek > 0 ? Math.min(100, Math.round((s.sessionsThisWeek / s.goalPerWeek) * 100)) : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('sportsWidget.thisWeek')}</span>
        <Badge variant={s.sessionsThisWeek > 0 ? 'success' : 'info'} size="sm">{t('sportsWidget.days', { count: s.sessionsThisWeek, goal: s.goalPerWeek })}</Badge>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--theme-surface-2)' }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('sportsWidget.progressLabel', { pct })}>
        <div className="h-full bg-green-500 rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ── Notifications ── */

export function NotificationsWidget() {
  const { t, i18n } = useTranslation('dashboard');
  const locale = localeFor(i18n.language);
  const { status, data, reload } = useWidgetData<DashboardNotification[]>(() => fetchRecentNotifications(3));

  if (status === 'loading') return <WidgetSkeleton rows={2} label={t('states.loading')} />;
  if (status === 'error') return <WidgetError message={t('states.error')} onRetry={reload} retryLabel={t('states.retry')} />;
  if (!data || data.length === 0) return <WidgetEmpty message={t('notificationsWidget.empty')} />;

  return (
    <ul className="space-y-2">
      {data.map((n) => {
        const variant = n.type === 'success' || n.type === 'error' || n.type === 'warning' ? n.type : 'info';
        return (
          <li key={n.id} className="flex items-start gap-2">
            <Badge variant={variant as 'info' | 'success' | 'error' | 'warning'} size="sm" aria-hidden="true">•</Badge>
            <div className="min-w-0">
              <div className="text-xs truncate" style={{ color: 'var(--theme-text)' }}>{n.title ?? n.body ?? t('notificationsWidget.untitled')}</div>
              <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{formatRelativeTime(n.created_at, locale, t)}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Weather (no live provider — honest no-data state) ── */

export function WeatherWidget() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="flex items-center gap-3">
      <CloudOff className="h-7 w-7 shrink-0" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
      <div>
        <div className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{t('weatherWidget.unavailableTitle')}</div>
        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('weatherWidget.unavailableDesc')}</div>
      </div>
    </div>
  );
}

/* ── Buddy (no buddy-match source wired — honest empty CTA) ── */

export function BuddyWidget() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="space-y-2">
      <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('buddyWidget.yourBuddy')}</div>
      <WidgetEmpty message={t('buddyWidget.empty')} />
      <Link to="/dashboard/social" className="text-xs font-medium underline underline-offset-2 inline-flex min-h-[44px] items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded" style={{ color: 'var(--theme-primary)' }}>
        {t('buddyWidget.find')}
      </Link>
    </div>
  );
}
