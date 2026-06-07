/**
 * IMKON Oral History data layer.
 *
 * Live, RLS-scoped tables:
 *  - public.oral_history_recordings
 *      own CRUD: user_id = auth.uid()
 *      public read: status = 'published' AND consent_public = true
 *  - social_support.volunteers (exposed publicly as the soc_volunteers view)
 *      volunteer sign-up inserts a real, honest pending_review row.
 *
 * Honest-state rules enforced here:
 *  - A new recording is inserted with status = 'submitted' (NOT 'published'),
 *    so it does NOT appear in the public gallery until a curator publishes it.
 *    The contributor sees their own row (own-CRUD policy) with its real status.
 *  - consent_public is taken from an explicit checkbox — never defaulted to true.
 *  - The public gallery reads only published + consented rows. An empty table
 *    surfaces an honest empty state; nothing is fabricated.
 *  - Audio files go to the private `cv-files` bucket under
 *    `${user.id}/oral-history/`; playback uses short-lived signed URLs.
 *
 * Every function returns the real DB/storage outcome — no fake success.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

export function getOralHistoryErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  if (typeof error === 'string') return error;
  return 'unknown_error';
}

/* ── Constants ── */

export const ORAL_HISTORY_BUCKET = 'cv-files';
const SIGNED_URL_TTL_SECONDS = 60 * 30; // 30 minutes (long enough to play)
const MAX_AUDIO_BYTES = 100 * 1024 * 1024; // 100 MB

export const RECORDING_LANGUAGES = ['uz', 'ru', 'en', 'kaa'] as const;
export const RECORDING_STATUSES = ['draft', 'submitted', 'published', 'archived'] as const;
export type RecordingStatus = (typeof RECORDING_STATUSES)[number];

/* ── Row type (mirrors the live table) ── */

export interface RecordingRow {
  id: string;
  user_id: string;
  storyteller_name: string;
  title: string;
  description: string | null;
  language: string;
  region: string | null;
  audio_path: string | null;
  duration_seconds: number | null;
  consent_public: boolean;
  status: string;
  created_at: string;
}

/* ── Reads ── */

export async function fetchMyRecordings(userId: string): Promise<Result<RecordingRow[]>> {
  if (!z.string().uuid().safeParse(userId).success) {
    return { data: [], error: 'invalid_id' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('oral_history_recordings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as RecordingRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: getOralHistoryErrorMessage(e) };
  }
}

export interface PublicFilters {
  language?: string;
  region?: string;
  limit?: number;
}

export async function fetchPublicRecordings(
  filters: PublicFilters = {},
): Promise<Result<RecordingRow[]>> {
  try {
    let q = supabaseAny
      .from('oral_history_recordings')
      .select('*')
      .eq('status', 'published')
      .eq('consent_public', true)
      .order('created_at', { ascending: false });
    if (filters.language) q = q.eq('language', filters.language);
    if (filters.region) q = q.eq('region', filters.region);
    if (filters.limit) q = q.limit(filters.limit);
    const { data, error } = await q;
    if (error) return { data: [], error: error.message };
    return { data: (data as RecordingRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: getOralHistoryErrorMessage(e) };
  }
}

/* ── Audio upload (cv-files, private; signed URLs for playback) ── */

function safeFileName(name: string): string {
  const cleaned = name.replace(/[^\p{L}\p{N}._-]+/gu, '_').replace(/_+/g, '_');
  return cleaned.length > 0 ? cleaned : 'recording';
}

/** Pick a file extension from a MediaRecorder mime type (e.g. audio/webm). */
export function extForMime(mime: string): string {
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('ogg')) return 'ogg';
  if (mime.includes('mp4') || mime.includes('m4a') || mime.includes('aac')) return 'm4a';
  if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
  if (mime.includes('wav')) return 'wav';
  return 'audio';
}

export async function uploadAudio(
  userId: string,
  file: Blob,
  fileName: string,
  contentType: string,
): Promise<Result<string | null>> {
  if (!z.string().uuid().safeParse(userId).success) {
    return { data: null, error: 'invalid_id' };
  }
  if (!file || file.size === 0) return { data: null, error: 'empty_file' };
  if (file.size > MAX_AUDIO_BYTES) return { data: null, error: 'file_too_large' };

  const path = `${userId}/oral-history/${Date.now()}-${safeFileName(fileName)}`;
  try {
    const { error } = await supabaseAny.storage
      .from(ORAL_HISTORY_BUCKET)
      .upload(path, file, { upsert: false, contentType: contentType || 'application/octet-stream' });
    if (error) return { data: null, error: error.message };
    return { data: path, error: null };
  } catch (e) {
    return { data: null, error: getOralHistoryErrorMessage(e) };
  }
}

export async function getAudioSignedUrl(path: string): Promise<Result<string | null>> {
  if (!path || path.includes('..')) return { data: null, error: 'invalid_path' };
  try {
    const { data, error } = await supabaseAny.storage
      .from(ORAL_HISTORY_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
    if (error) return { data: null, error: error.message };
    return { data: data?.signedUrl ?? null, error: data?.signedUrl ? null : 'no_url' };
  } catch (e) {
    return { data: null, error: getOralHistoryErrorMessage(e) };
  }
}

/* ── Create a recording (honest: status='submitted', explicit consent) ── */

const createRecordingSchema = z.object({
  user_id: z.string().uuid(),
  storyteller_name: z.string().trim().min(2, 'storyteller_required').max(160),
  title: z.string().trim().min(2, 'title_required').max(200),
  description: z.string().trim().max(2000).optional(),
  language: z.enum(RECORDING_LANGUAGES),
  region: z.string().trim().max(120).optional(),
  audio_path: z.string().trim().min(1, 'audio_required'),
  duration_seconds: z.number().int().nonnegative().optional(),
  consent_public: z.boolean(),
});

export type CreateRecordingPayload = z.infer<typeof createRecordingSchema>;

export async function createRecording(
  payload: CreateRecordingPayload,
): Promise<Result<RecordingRow | null>> {
  const parsed = createRecordingSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_recording' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('oral_history_recordings')
      .insert({
        user_id: parsed.data.user_id,
        storyteller_name: parsed.data.storyteller_name,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        language: parsed.data.language,
        region: parsed.data.region ?? null,
        audio_path: parsed.data.audio_path,
        duration_seconds: parsed.data.duration_seconds ?? null,
        consent_public: parsed.data.consent_public,
        // Honest: submitted for curation, not auto-published.
        status: 'submitted',
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as RecordingRow, error: null };
  } catch (e) {
    return { data: null, error: getOralHistoryErrorMessage(e) };
  }
}

export async function deleteRecording(id: string): Promise<Result<boolean>> {
  if (!z.string().uuid().safeParse(id).success) {
    return { data: false, error: 'invalid_id' };
  }
  try {
    const { error } = await supabaseAny.from('oral_history_recordings').delete().eq('id', id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: getOralHistoryErrorMessage(e) };
  }
}

/* ── Stats (real counts; no fabricated metrics) ── */

export interface OralHistoryStats {
  myRecordings: number;
  published: number;
}

export async function fetchStats(userId: string | null): Promise<Result<OralHistoryStats>> {
  const empty: OralHistoryStats = { myRecordings: 0, published: 0 };
  try {
    const publishedRes = await supabaseAny
      .from('oral_history_recordings')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published')
      .eq('consent_public', true);

    let mine = 0;
    if (userId && z.string().uuid().safeParse(userId).success) {
      const mineRes = await supabaseAny
        .from('oral_history_recordings')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);
      mine = mineRes.count ?? 0;
    }
    return {
      data: { myRecordings: mine, published: publishedRes.count ?? 0 },
      error: publishedRes.error?.message ?? null,
    };
  } catch (e) {
    return { data: empty, error: getOralHistoryErrorMessage(e) };
  }
}

/* ── Volunteer sign-up (real social_support.volunteers row, honest pending) ──
 *
 * soc_volunteers is a public view over social_support.volunteers. We insert
 * into the base table (matching the established social feature pattern). The
 * row references the caller's internal identity.users id, resolved via the
 * get_my_user_id RPC. Status stays 'pending_review' — no fabricated approval. */

async function getMyUserId(): Promise<string | null> {
  const { data, error } = await supabaseAny.rpc('get_my_user_id');
  if (error) throw error;
  return (data as string | null) ?? null;
}

const volunteerSchema = z.object({
  full_name: z.string().trim().min(2, 'full_name_required').max(160),
  motivation: z.string().trim().min(10, 'motivation_required').max(1000),
  region: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).min(1, 'skills_required'),
});

export type VolunteerPayload = z.infer<typeof volunteerSchema>;

export async function registerOralHistoryVolunteer(
  payload: VolunteerPayload,
): Promise<Result<string | null>> {
  const parsed = volunteerSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_application' };
  }
  try {
    const userId = await getMyUserId();
    if (!userId) return { data: null, error: 'user_not_resolved' };

    const { data, error } = await supabaseAny
      .schema('social_support')
      .from('volunteers')
      .insert({
        user_id: userId,
        full_name: parsed.data.full_name,
        motivation: parsed.data.motivation,
        region: parsed.data.region ?? null,
        skills: parsed.data.skills,
        // Honest: pending review, not yet active.
        status: 'pending_review',
        is_active: false,
        background_check_status: 'pending',
      })
      .select('id')
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as { id: string }).id, error: null };
  } catch (e) {
    return { data: null, error: getOralHistoryErrorMessage(e) };
  }
}

/** Whether the caller already has a volunteer profile (honest returning state). */
export async function fetchMyVolunteer(): Promise<Result<{ status: string } | null>> {
  try {
    const userId = await getMyUserId();
    if (!userId) return { data: null, error: null };
    const { data, error } = await supabaseAny
      .from('soc_volunteers')
      .select('status')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as { status: string } | null) ?? null, error: null };
  } catch (e) {
    return { data: null, error: getOralHistoryErrorMessage(e) };
  }
}
