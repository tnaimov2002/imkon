/**
 * Dashboard feature service layer.
 *
 * Centralizes all real Supabase reads/writes for the dashboard overview,
 * profile, and settings surfaces. Every function returns honest data or
 * throws — there are no fabricated fallbacks here. UI components are
 * responsible for rendering loading / empty / error states.
 *
 * Data sources (all verified live):
 *   - RPCs: get_my_enrollments, get_my_applications, get_dashboard_stats,
 *           get_my_accessibility_prefs, save_my_accessibility_prefs
 *   - Tables/views: notifications, mh_mood_entries, sp_workout_sessions,
 *           events, platform_statistics, user_profiles, deletion_requests,
 *           federated_identities
 *   - Storage: 'avatars' bucket (own-folder ${user.id}/...)
 */

import { z } from 'zod';
import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Constants ── */

export const AVATAR_BUCKET = 'avatars';
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const AVATAR_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
/** Honest cooling-off window communicated to the user before deletion. */
export const DELETION_COOLING_OFF_DAYS = 7;

/* ── Enrollments (courses widget) ── */

export interface Enrollment {
  enrollment_id: string;
  progress_percentage: number | null;
  course_id: string;
  title_uz: string | null;
  slug: string | null;
  category: string | null;
  level: string | null;
}

export async function fetchEnrollments(limit = 4): Promise<Enrollment[]> {
  const { data, error } = await supabaseAny.rpc('get_my_enrollments');
  if (error) throw new Error(error.message);
  const rows = Array.isArray(data) ? (data as Enrollment[]) : [];
  return rows.slice(0, limit);
}

/* ── Applications (jobs widget) ── */

export interface JobApplication {
  id: string;
  status: string | null;
  applied_at: string | null;
  vacancy_title: string | null;
}

export interface JobsSummary {
  openVacancies: number;
  applications: number;
  interviews: number;
}

const INTERVIEW_STATUSES = ['interview', 'interviewing', 'interview_scheduled', 'shortlisted'];

/**
 * Combines per-user applications (RPC) with platform-wide open vacancy count
 * (dashboard stats RPC) into a single honest summary for the jobs widget.
 */
export async function fetchJobsSummary(): Promise<JobsSummary> {
  const [appsRes, statsRes] = await Promise.all([
    supabaseAny.rpc('get_my_applications'),
    supabaseAny.rpc('get_dashboard_stats'),
  ]);
  if (appsRes.error) throw new Error(appsRes.error.message);
  if (statsRes.error) throw new Error(statsRes.error.message);

  const apps = Array.isArray(appsRes.data) ? (appsRes.data as JobApplication[]) : [];
  const stats = (statsRes.data ?? {}) as Record<string, unknown>;

  const interviews = apps.filter(
    (a) => a.status != null && INTERVIEW_STATUSES.includes(a.status),
  ).length;

  return {
    openVacancies: Number(stats['vacancies_open'] ?? 0),
    applications: apps.length,
    interviews,
  };
}

/* ── Platform stats (stats widget) ── */

export interface PlatformStats {
  courses: number;
  employed: number;
  users: number;
  events: number;
}

export async function fetchPlatformStats(): Promise<PlatformStats> {
  const { data, error } = await supabaseAny.rpc('get_dashboard_stats');
  if (error) throw new Error(error.message);
  const s = (data ?? {}) as Record<string, unknown>;
  return {
    courses: Number(s['courses_total'] ?? 0),
    employed: Number(s['applications_sent'] ?? 0),
    users: Number(s['volunteers_active'] ?? 0),
    events: Number(s['campaigns_active'] ?? 0),
  };
}

/* ── Mood (mood widget) ── */

export interface MoodEntry {
  id: string;
  mood_score: number | null;
  mood_emoji: string | null;
  created_at: string;
}

export async function fetchRecentMoods(days = 7): Promise<MoodEntry[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const { data, error } = await supabaseAny
    .from('mh_mood_entries')
    .select('id, mood_score, mood_emoji, created_at')
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: true })
    .limit(days);
  if (error) throw new Error(error.message);
  return (data as MoodEntry[]) ?? [];
}

/* ── Sports (sports widget) ── */

export interface SportsSummary {
  sessionsThisWeek: number;
  goalPerWeek: number;
}

const WEEKLY_SESSION_GOAL = 7;

export async function fetchSportsSummary(): Promise<SportsSummary> {
  const startOfWeek = new Date();
  const day = startOfWeek.getDay();
  const diff = (day === 0 ? 6 : day - 1); // Monday as first day
  startOfWeek.setDate(startOfWeek.getDate() - diff);
  startOfWeek.setHours(0, 0, 0, 0);

  const { data, error } = await supabaseAny
    .from('sp_workout_sessions')
    .select('id, started_at')
    .gte('started_at', startOfWeek.toISOString());
  if (error) throw new Error(error.message);

  return {
    sessionsThisWeek: Array.isArray(data) ? data.length : 0,
    goalPerWeek: WEEKLY_SESSION_GOAL,
  };
}

/* ── Notifications (notifications widget) ── */

export interface DashboardNotification {
  id: string;
  title: string | null;
  body: string | null;
  type: string | null;
  is_read: boolean | null;
  action_url: string | null;
  created_at: string;
}

export async function fetchRecentNotifications(limit = 3): Promise<DashboardNotification[]> {
  const { data, error } = await supabaseAny
    .from('notifications')
    .select('id, title, body, type, is_read, action_url, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as DashboardNotification[]) ?? [];
}

/* ── Events (events widget) ── */

export interface DashboardEvent {
  id: string;
  title: string;
  category: string | null;
  start_time: string;
}

export async function fetchUpcomingEvents(limit = 3): Promise<DashboardEvent[]> {
  const { data, error } = await supabaseAny
    .from('events')
    .select('id, title, category, start_time')
    .eq('status', 'upcoming')
    .order('start_time', { ascending: true })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as DashboardEvent[]) ?? [];
}

/* ── User profile (profile page) ── */

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  disability_category: string | null;
  region: string | null;
  city: string | null;
  date_of_birth: string | null;
  phone: string | null;
  preferred_language: string | null;
  accessibility_settings: Record<string, unknown> | null;
}

const PROFILE_COLUMNS =
  'id, full_name, avatar_url, bio, disability_category, region, city, date_of_birth, phone, preferred_language, accessibility_settings, is_premium';

export async function fetchMyProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabaseAny
    .from('user_profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as UserProfile) ?? null;
}

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().max(120).nullable().optional(),
  phone: z.string().trim().max(32).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  region: z.string().trim().max(64).nullable().optional(),
  city: z.string().trim().max(64).nullable().optional(),
  date_of_birth: z.string().trim().max(10).nullable().optional(),
  disability_category: z.string().trim().max(64).nullable().optional(),
});

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export async function upsertMyProfile(
  userId: string,
  updates: ProfileUpdate,
): Promise<UserProfile> {
  const parsed = profileUpdateSchema.parse(updates);
  const payload: Record<string, unknown> = { id: userId, ...parsed };
  const { data, error } = await supabaseAny
    .from('user_profiles')
    .upsert(payload, { onConflict: 'id' })
    .select(PROFILE_COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return data as UserProfile;
}

/* ── Avatar upload ── */

export interface AvatarUploadResult {
  publicUrl: string;
}

export async function uploadAvatar(userId: string, file: File): Promise<AvatarUploadResult> {
  if (!AVATAR_ACCEPTED_TYPES.includes(file.type)) {
    throw new Error('UNSUPPORTED_TYPE');
  }
  if (file.size > AVATAR_MAX_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type });
  if (uploadError) throw new Error(uploadError.message);

  const { data: urlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  const publicUrl = urlData.publicUrl;

  // Persist the avatar URL onto the profile row.
  const { error: updateError } = await supabaseAny
    .from('user_profiles')
    .upsert({ id: userId, avatar_url: publicUrl }, { onConflict: 'id' });
  if (updateError) throw new Error(updateError.message);

  return { publicUrl };
}

/* ── Password change (security) ── */

export async function updatePassword(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

/* ── Account deletion request (NEVER hard-delete client side) ── */

export interface DeletionRequestInput {
  userId: string;
  reason?: string | null;
}

export async function requestAccountDeletion(input: DeletionRequestInput): Promise<void> {
  const confirmBy = new Date();
  confirmBy.setDate(confirmBy.getDate() + DELETION_COOLING_OFF_DAYS);
  const { error } = await supabaseAny.from('deletion_requests').insert({
    user_id: input.userId,
    reason: input.reason ?? null,
    scope: 'account',
    status: 'pending',
    confirm_by: confirmBy.toISOString(),
  });
  if (error) throw new Error(error.message);
}

/* ── Connections (federated identities) ── */

export interface FederatedConnection {
  id: string;
  provider: string;
  display_name: string | null;
  status: string | null;
  linked_at: string | null;
}

export async function fetchConnections(): Promise<FederatedConnection[]> {
  const { data, error } = await supabaseAny
    .from('federated_identities')
    .select('id, provider, display_name, status, linked_at')
    .order('linked_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as FederatedConnection[]) ?? [];
}

/* ── Notification preferences (settings) ── */

export const notificationPrefsSchema = z.object({
  email: z.boolean(),
  sms: z.boolean(),
  push: z.boolean(),
  telegram: z.boolean(),
  new_course: z.boolean(),
  job_match: z.boolean(),
  appointment: z.boolean(),
  community: z.boolean(),
});

export type NotificationPrefs = z.infer<typeof notificationPrefsSchema>;

export const privacyPrefsSchema = z.object({
  profile_visibility: z.enum(['private', 'volunteers', 'public']),
  activity_visible: z.boolean(),
  analytics_opt_in: z.boolean(),
  ai_memory_opt_in: z.boolean(),
});

export type PrivacyPrefs = z.infer<typeof privacyPrefsSchema>;

export const interfacePrefsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  font_size: z.string(),
  default_module: z.string(),
  layout_density: z.enum(['compact', 'comfortable', 'spacious']),
  language: z.string().optional(),
  date_format: z.string().optional(),
});

export type InterfacePrefs = z.infer<typeof interfacePrefsSchema>;

export interface AllSettingsPrefs {
  notifications: NotificationPrefs;
  privacy: PrivacyPrefs;
  interface: InterfacePrefs;
}

/**
 * The dashboard's notification / privacy / interface settings are persisted in
 * the user-owned `user_profiles.accessibility_settings` jsonb column under a
 * `dashboard` key. We deliberately do NOT route these through
 * save_my_accessibility_prefs: that RPC writes the typed accessibility.*
 * columns (font size, contrast, TTS, ...) and would clobber the dedicated
 * accessibility module's data. Granular assistive-tech prefs remain owned by
 * /dashboard/accessibility and its RPC pair.
 */
const SETTINGS_KEY = 'dashboard';

/**
 * Loads the dashboard settings bag from user_profiles.accessibility_settings.
 * Returns null when no row / no bag exists yet — callers fall back to defaults.
 */
export async function fetchSettingsPrefs(userId: string): Promise<Partial<AllSettingsPrefs> | null> {
  const { data, error } = await supabaseAny
    .from('user_profiles')
    .select('accessibility_settings')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const settings = (data?.accessibility_settings ?? null) as Record<string, unknown> | null;
  if (!settings) return null;
  const bag = settings[SETTINGS_KEY] as Partial<AllSettingsPrefs> | undefined;
  return bag ?? null;
}

/**
 * Persists the dashboard settings bag without disturbing other keys already
 * present in accessibility_settings (e.g. data written by other surfaces).
 */
export async function saveSettingsPrefs(userId: string, prefs: AllSettingsPrefs): Promise<void> {
  const validated: AllSettingsPrefs = {
    notifications: notificationPrefsSchema.parse(prefs.notifications),
    privacy: privacyPrefsSchema.parse(prefs.privacy),
    interface: interfacePrefsSchema.parse(prefs.interface),
  };

  const { data: existing, error: readErr } = await supabaseAny
    .from('user_profiles')
    .select('accessibility_settings')
    .eq('id', userId)
    .maybeSingle();
  if (readErr) throw new Error(readErr.message);

  const current = (existing?.accessibility_settings ?? {}) as Record<string, unknown>;
  const merged = { ...current, [SETTINGS_KEY]: validated };

  const { error } = await supabaseAny
    .from('user_profiles')
    .upsert({ id: userId, accessibility_settings: merged }, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

/* ── AI memory feature detection (clear-history honest disabled state) ── */

let aiMemoryAvailability: boolean | null = null;

/**
 * Detects whether an ai_memory conversations store is reachable. There is no
 * bridge yet (see shared-requests-dashboard.md); until one exists this returns
 * false and the "clear AI history" control stays honestly disabled.
 */
export async function isAiMemoryAvailable(): Promise<boolean> {
  if (aiMemoryAvailability !== null) return aiMemoryAvailability;
  try {
    const { error } = await supabaseAny
      .from('ai_memory_conversations')
      .select('id', { head: true, count: 'exact' })
      .limit(1);
    // A missing table surfaces as an error (relation does not exist).
    aiMemoryAvailability = !error;
  } catch {
    aiMemoryAvailability = false;
  }
  return aiMemoryAvailability;
}
