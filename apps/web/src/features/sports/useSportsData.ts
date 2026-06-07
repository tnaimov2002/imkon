/**
 * IMKON Sport va Fitness data hooks (read side).
 *
 * Thin React wrappers over sportsApi that expose loading/error/empty so every
 * screen renders honest async states. Catalog hooks are public-read; the
 * personal hooks are user-scoped via useAuth (empty when signed out).
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchActivities,
  fetchPrograms,
  fetchTrainers,
  fetchTeams,
  fetchEvents,
  fetchMyTeamMemberships,
  fetchMyPrograms,
  fetchMyWorkouts,
  type ActivityRow,
  type ProgramRow,
  type TrainerRow,
  type TeamRow,
  type EventRow,
  type TeamMemberRow,
  type UserProgramRow,
  type WorkoutSessionRow,
} from './sportsApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

function usePublicResource<T>(
  loader: () => Promise<{ data: T; error: string | null }>,
  empty: T,
): AsyncState<T> {
  const [data, setData] = useState<T>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await loader();
    setData(result.data);
    setError(result.error);
    setLoading(false);
    // loader identity is stable (module-level fn) — intentionally excluded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

export function useActivities(): AsyncState<ActivityRow[]> {
  return usePublicResource<ActivityRow[]>(fetchActivities, []);
}

export function usePrograms(): AsyncState<ProgramRow[]> {
  return usePublicResource<ProgramRow[]>(fetchPrograms, []);
}

export function useTrainers(): AsyncState<TrainerRow[]> {
  return usePublicResource<TrainerRow[]>(fetchTrainers, []);
}

export function useTeams(): AsyncState<TeamRow[]> {
  return usePublicResource<TeamRow[]>(fetchTeams, []);
}

export function useEvents(): AsyncState<EventRow[]> {
  return usePublicResource<EventRow[]>(fetchEvents, []);
}

/* ── User-scoped ── */

function useUserResource<T>(
  loader: (userId: string) => Promise<{ data: T; error: string | null }>,
  empty: T,
): AsyncState<T> {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState<T>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) {
      setData(empty);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await loader(userId);
    setData(result.data);
    setError(result.error);
    setLoading(false);
    // loader identity is stable; empty is a constant literal from caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

export function useMyTeamMemberships(): AsyncState<TeamMemberRow[]> {
  return useUserResource<TeamMemberRow[]>(fetchMyTeamMemberships, []);
}

export function useMyPrograms(): AsyncState<UserProgramRow[]> {
  return useUserResource<UserProgramRow[]>(fetchMyPrograms, []);
}

export function useMyWorkouts(): AsyncState<WorkoutSessionRow[]> {
  return useUserResource<WorkoutSessionRow[]>(fetchMyWorkouts, []);
}

/* ── Derived personal dashboard stats (honest, from real sessions) ── */

export interface RoutineStats {
  totalSessions: number;
  totalMinutes: number;
  activeDays: number;
  avgEffort: number | null;
  /** Minutes per ISO-week label for the last up-to-7 weeks, oldest first. */
  weekly: Array<{ label: string; minutes: number }>;
  /** Current consecutive-day streak ending today (or yesterday). */
  streakDays: number;
}

/** Compute honest routine stats from the user's real workout sessions. */
export function useRoutineStats(
  sessions: WorkoutSessionRow[],
): RoutineStats {
  return useMemo(() => deriveRoutineStats(sessions), [sessions]);
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function isoWeekStart(d: Date): Date {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setDate(date.getDate() - day);
  return date;
}

export function deriveRoutineStats(sessions: WorkoutSessionRow[]): RoutineStats {
  const dated = sessions
    .map((s) => ({ ...s, when: s.started_at ?? s.created_at }))
    .filter((s) => Boolean(s.when));

  const totalSessions = dated.length;
  const totalMinutes = dated.reduce((sum, s) => sum + (s.duration_minutes ?? 0), 0);

  const dayset = new Set(dated.map((s) => dayKey(new Date(s.when!))));
  const activeDays = dayset.size;

  const efforts = dated
    .map((s) => s.perceived_effort)
    .filter((e): e is number => typeof e === 'number');
  const avgEffort =
    efforts.length > 0
      ? Math.round((efforts.reduce((a, b) => a + b, 0) / efforts.length) * 10) / 10
      : null;

  // Weekly minutes for the last 7 ISO weeks (oldest first).
  const now = new Date();
  const buckets: Array<{ label: string; minutes: number; start: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const start = isoWeekStart(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7));
    buckets.push({ label: '', minutes: 0, start: start.getTime() });
  }
  for (const s of dated) {
    const ws = isoWeekStart(new Date(s.when!)).getTime();
    const bucket = buckets.find((b) => b.start === ws);
    if (bucket) bucket.minutes += s.duration_minutes ?? 0;
  }
  const weekly = buckets.map((b, idx) => ({
    label: `${idx + 1}`,
    minutes: b.minutes,
  }));

  // Consecutive-day streak ending today or yesterday.
  let streakDays = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dayset.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (dayset.has(dayKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { totalSessions, totalMinutes, activeDays, avgEffort, weekly, streakDays };
}
