/**
 * IMKON Sport va Fitness data layer.
 *
 * All reads/writes go through the PostgREST-exposed public bridge views
 * (security_invoker + RLS). Catalog views are public-read; user-scoped views
 * (sp_user_programs, sp_workout_sessions, sp_team_members) gate rows by
 * user_id = auth.uid() per the underlying sports.* RLS policies.
 *
 * Bridge views (live DB):
 *  - sp_activities       (public read)
 *  - sp_programs         (public read)
 *  - sp_trainers         (public read — no contact fields in schema)
 *  - sp_teams            (public read — contact_info jsonb present)
 *  - sp_events           (public read)
 *  - sp_team_members     (select all / insert+delete own)
 *  - sp_user_programs    (select/insert/update own)
 *  - sp_workout_sessions (select/insert/update own)
 *  - notifications       (insert/select own — used for trainer booking record)
 *
 * Honesty note: there is no trainer-booking table in the schema and trainers
 * carry no contact fields, so "book trainer" records a personal notification
 * (a real, persisted booking request) rather than fabricating a confirmation
 * or inventing contact details. See audit/raw/shared-requests-sports.md.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';
import type { LocalizedText, LocalizedList } from './localized';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

/* ── Row types (shape of the public bridge views) ── */

export interface ActivityRow {
  id: string;
  slug: string;
  name: LocalizedText | null;
  category: string | null;
  description_md: LocalizedText | null;
  benefits: LocalizedList | null;
  adaptations: LocalizedText | null;
  equipment_required: LocalizedList | null;
  equipment_optional: LocalizedList | null;
  skill_levels: { levels?: string[] } | null;
  is_paralympic: boolean;
  is_competitive: boolean;
  suitable_for_disabilities: string[] | null;
  popularity_score: number | null;
  created_at: string;
}

export interface ProgramRow {
  id: string;
  slug: string;
  name: LocalizedText | null;
  description: LocalizedText | null;
  target_goal: string | null;
  duration_weeks: number | null;
  difficulty_level: string | null;
  activities_covered: string[] | null;
  requirements: LocalizedList | null;
  medical_clearance_required: boolean;
  weekly_structure: unknown | null;
  is_free: boolean;
  price_uzs: number | null;
  enrollment_count: number | null;
  completion_rate: number | string | null;
  rating: number | string | null;
  created_at: string;
}

export interface TrainerRow {
  id: string;
  user_id: string | null;
  full_name: string;
  photo_url: string | null;
  bio: LocalizedText | null;
  specializations: LocalizedList | null;
  certifications: { items?: Array<{ name?: LocalizedText; year?: number }> } | null;
  paralympic_credentials: { level?: string; since?: number } | null;
  years_experience: number | null;
  disabilities_experience: string[] | null;
  languages: string[] | null;
  coaching_philosophy: string | null;
  pricing: { per_session_uzs?: number; per_month_uzs?: number } | null;
  availability_schedule: { days?: string[]; hours?: string } | null;
  offers_online: boolean;
  offers_in_person: boolean;
  location: string | null;
  rating: number | string | null;
  review_count: number | null;
  sessions_completed: number | null;
  verified: boolean;
  created_at: string;
}

export interface TeamContactInfo {
  email?: string;
  phone?: string;
}

export interface TeamRow {
  id: string;
  name: string;
  sport_activity_id: string | null;
  location: string | null;
  member_count: number | null;
  max_members: number | null;
  practice_schedule: { days?: string[]; time?: string; venue?: string } | null;
  achievements: { items?: Array<{ year?: number; title?: LocalizedText }> } | null;
  is_accepting_members: boolean;
  contact_info: TeamContactInfo | null;
  created_at: string;
}

export interface EventRow {
  id: string;
  name: string;
  event_type: string | null;
  sport_activity_id: string | null;
  start_at: string | null;
  end_at: string | null;
  location: string | null;
  description: LocalizedText | null;
  registration_required: boolean;
  registration_url: string | null;
  entry_fee_uzs: number | null;
  accessibility_features: Record<string, boolean> | null;
  organizer: string | null;
  expected_attendees: number | null;
  created_at: string;
}

export interface TeamMemberRow {
  team_id: string;
  user_id: string;
  joined_at: string;
  role: string | null;
}

export interface UserProgramRow {
  id: string;
  user_id: string;
  program_id: string | null;
  started_at: string;
  current_week: number | null;
  completed_at: string | null;
  progress_data: unknown | null;
  feedback: unknown | null;
  modifications: unknown | null;
}

export interface WorkoutSessionRow {
  id: string;
  user_id: string;
  activity_id: string | null;
  program_id: string | null;
  trainer_id: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_minutes: number | null;
  perceived_effort: number | null;
  metrics_captured: unknown | null;
  injuries_reported: unknown | null;
  notes: string | null;
  created_at: string;
}

/* ── Catalog reads (public) ── */

export async function fetchActivities(): Promise<Result<ActivityRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_activities')
      .select('*')
      .order('popularity_score', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as ActivityRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchPrograms(): Promise<Result<ProgramRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_programs')
      .select('*')
      .order('duration_weeks', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as ProgramRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchTrainers(): Promise<Result<TrainerRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_trainers')
      .select('*')
      .order('rating', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as TrainerRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchTeams(): Promise<Result<TeamRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_teams')
      .select('*')
      .order('name', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as TeamRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchEvents(): Promise<Result<EventRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_events')
      .select('*')
      .order('start_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as EventRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── Team membership (real per-user) ── */

export async function fetchMyTeamMemberships(userId: string): Promise<Result<TeamMemberRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_team_members')
      .select('*')
      .eq('user_id', userId);
    if (error) return { data: [], error: error.message };
    return { data: (data as TeamMemberRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const joinTeamSchema = z.object({
  team_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type JoinTeam = z.infer<typeof joinTeamSchema>;

export async function joinTeam(payload: JoinTeam): Promise<Result<TeamMemberRow | null>> {
  const parsed = joinTeamSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('sp_team_members')
      .insert({
        team_id: parsed.data.team_id,
        user_id: parsed.data.user_id,
        role: 'member',
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as TeamMemberRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const leaveTeamSchema = z.object({
  team_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type LeaveTeam = z.infer<typeof leaveTeamSchema>;

export async function leaveTeam(payload: LeaveTeam): Promise<Result<boolean>> {
  const parsed = leaveTeamSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { error } = await supabaseAny
      .from('sp_team_members')
      .delete()
      .eq('team_id', parsed.data.team_id)
      .eq('user_id', parsed.data.user_id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Program enrollment (real per-user) ── */

export async function fetchMyPrograms(userId: string): Promise<Result<UserProgramRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_user_programs')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as UserProgramRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const enrollSchema = z.object({
  user_id: z.string().uuid(),
  program_id: z.string().uuid(),
});

export type EnrollProgram = z.infer<typeof enrollSchema>;

export async function enrollProgram(payload: EnrollProgram): Promise<Result<UserProgramRow | null>> {
  const parsed = enrollSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('sp_user_programs')
      .insert({
        user_id: parsed.data.user_id,
        program_id: parsed.data.program_id,
        current_week: 1,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as UserProgramRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Workout sessions (real per-user CRUD) ── */

export async function fetchMyWorkouts(userId: string): Promise<Result<WorkoutSessionRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('sp_workout_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false, nullsFirst: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as WorkoutSessionRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const logWorkoutSchema = z.object({
  user_id: z.string().uuid(),
  activity_id: z.string().uuid().optional(),
  program_id: z.string().uuid().optional(),
  duration_minutes: z.number().int().positive().max(600),
  perceived_effort: z.number().int().min(1).max(10).optional(),
  notes: z.string().trim().max(500).optional(),
  started_at: z.string().optional(),
});

export type LogWorkout = z.infer<typeof logWorkoutSchema>;

/** Log a completed workout session (started_at..now). */
export async function logWorkout(payload: LogWorkout): Promise<Result<WorkoutSessionRow | null>> {
  const parsed = logWorkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  const now = new Date();
  const startedAt = parsed.data.started_at
    ? parsed.data.started_at
    : new Date(now.getTime() - parsed.data.duration_minutes * 60_000).toISOString();
  try {
    const { data, error } = await supabaseAny
      .from('sp_workout_sessions')
      .insert({
        user_id: parsed.data.user_id,
        activity_id: parsed.data.activity_id ?? null,
        program_id: parsed.data.program_id ?? null,
        started_at: startedAt,
        ended_at: now.toISOString(),
        duration_minutes: parsed.data.duration_minutes,
        perceived_effort: parsed.data.perceived_effort ?? null,
        notes: parsed.data.notes ?? null,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as WorkoutSessionRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

export async function deleteWorkout(id: string, userId: string): Promise<Result<boolean>> {
  if (!z.string().uuid().safeParse(id).success) {
    return { data: false, error: 'invalid' };
  }
  try {
    const { error } = await supabaseAny
      .from('sp_workout_sessions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Trainer booking request (honest: persisted notification, no fake confirm) ── */

const bookTrainerSchema = z.object({
  user_id: z.string().uuid(),
  trainer_id: z.string().uuid(),
  trainer_name: z.string().trim().min(1).max(120),
  /** Pre-built localized title/body so the service stays i18n-agnostic. */
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(500),
});

export type BookTrainer = z.infer<typeof bookTrainerSchema>;

/**
 * Record a trainer booking request as a real, persisted personal notification.
 * Returns the trainer's contact channel honestly: the schema has no trainer
 * contact fields, so callers should surface "request recorded, the team will
 * reach out" rather than fabricating a direct phone/email.
 */
export async function bookTrainer(payload: BookTrainer): Promise<Result<boolean>> {
  const parsed = bookTrainerSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { error } = await supabaseAny.from('notifications').insert({
      user_id: parsed.data.user_id,
      title: parsed.data.title,
      body: parsed.data.body,
      type: 'sports_trainer_booking',
      is_read: false,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}
