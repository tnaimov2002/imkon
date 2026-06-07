/**
 * IMKON Speakers Bureau data layer.
 *
 * All reads/writes go through the live, RLS-scoped public tables:
 *  - public.speakers          (public read where is_active=true; own CRUD via
 *                              user_id = auth.uid())
 *  - public.speaker_bookings  (requester CRUD via requester_id = auth.uid();
 *                              speaker read of bookings for their own profile)
 *
 * Honest-state rules enforced here:
 *  - The directory only ever shows real, active speakers. There are no mock
 *    speakers; an empty table surfaces an honest empty state in the UI.
 *  - "Become a speaker" inserts a REAL speakers row with is_active = false, so
 *    the application is genuinely pending review and does NOT appear in the
 *    public directory until an admin activates it. The applicant can see their
 *    own pending row (speakers_own policy) and the UI shows an honest
 *    "under review" state.
 *  - Booking quotes are COMPUTED from the speaker's fee_policy — never
 *    hardcoded. A `free` speaker shows "no fee"; `honorarium`/`paid` speakers
 *    show an honest "fee discussed with speaker" message because the schema
 *    does not store concrete amounts (no fabricated numbers).
 *
 * Speaker sample/intro video uploads go to the private `cv-files` bucket under
 * `${user.id}/speaker/` (feature-detected — handled gracefully if the bucket is
 * unavailable). Nothing here fabricates success: every result reports the real
 * DB/storage outcome.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';
import type { LocalizedText } from './localized';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

export function getSpeakersErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  if (typeof error === 'string') return error;
  return 'unknown_error';
}

/* ── Constants (mirror the DB check constraints) ── */

export const SPEAKER_BUCKET = 'cv-files';
const SIGNED_URL_TTL_SECONDS = 60 * 10; // 10 minutes
const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB

export const FEE_POLICIES = ['free', 'honorarium', 'paid'] as const;
export type FeePolicy = (typeof FEE_POLICIES)[number];

export const SPEAKER_FORMATS = ['online', 'in_person', 'hybrid'] as const;
export type SpeakerFormat = (typeof SPEAKER_FORMATS)[number];

export const BOOKING_STATUSES = [
  'pending',
  'accepted',
  'declined',
  'completed',
  'cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const SPEAKER_LANGUAGES = ['uz', 'ru', 'en', 'kaa'] as const;

/* ── Row types (mirror the live table columns) ── */

export interface SpeakerRow {
  id: string;
  user_id: string | null;
  full_name: string;
  bio: LocalizedText | null;
  topics: string[];
  languages: string[];
  region: string | null;
  formats: string[];
  fee_policy: string;
  is_active: boolean;
  created_at: string;
}

export interface SpeakerBookingRow {
  id: string;
  speaker_id: string;
  requester_id: string;
  organization: string | null;
  event_date: string | null;
  topic: string;
  format: string;
  message: string | null;
  status: string;
  created_at: string;
}

/* ── Quote computation (computed, never hardcoded) ── */

export interface SpeakerQuote {
  /** i18n key the UI renders for the headline fee statement. */
  feeKey: 'quote_free' | 'quote_honorarium' | 'quote_paid';
  /** Whether a concrete amount is known. The schema stores none, so this is
   *  always false today — the UI must NOT invent a number. */
  hasAmount: false;
}

/** Derive an honest fee statement purely from the speaker's fee_policy. */
export function computeQuote(feePolicy: string): SpeakerQuote {
  if (feePolicy === 'free') return { feeKey: 'quote_free', hasAmount: false };
  if (feePolicy === 'honorarium') return { feeKey: 'quote_honorarium', hasAmount: false };
  return { feeKey: 'quote_paid', hasAmount: false };
}

/* ── Directory reads ── */

export interface SpeakerFilters {
  search?: string | undefined;
  topic?: string | undefined;
  format?: string | undefined;
  feePolicy?: string | undefined;
  language?: string | undefined;
}

export async function fetchSpeakers(filters: SpeakerFilters = {}): Promise<Result<SpeakerRow[]>> {
  try {
    let q = supabaseAny
      .from('speakers')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (filters.topic) q = q.contains('topics', [filters.topic]);
    if (filters.format) q = q.contains('formats', [filters.format]);
    if (filters.language) q = q.contains('languages', [filters.language]);
    if (filters.feePolicy) q = q.eq('fee_policy', filters.feePolicy);

    const { data, error } = await q;
    if (error) return { data: [], error: error.message };

    let rows = (data as SpeakerRow[]) ?? [];

    // Free-text search is applied client-side over full_name + topics so we do
    // not depend on a DB text index; it is honest (filters real rows only).
    const term = filters.search?.trim().toLowerCase();
    if (term) {
      rows = rows.filter((r) => {
        const inName = r.full_name.toLowerCase().includes(term);
        const inTopics = (r.topics ?? []).some((t) => t.toLowerCase().includes(term));
        return inName || inTopics;
      });
    }
    return { data: rows, error: null };
  } catch (e) {
    return { data: [], error: getSpeakersErrorMessage(e) };
  }
}

export async function fetchSpeakerById(id: string): Promise<Result<SpeakerRow | null>> {
  if (!z.string().uuid().safeParse(id).success) {
    return { data: null, error: 'invalid_id' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('speakers')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as SpeakerRow | null) ?? null, error: null };
  } catch (e) {
    return { data: null, error: getSpeakersErrorMessage(e) };
  }
}

/** The signed-in user's own speaker profile (any is_active state), if any. */
export async function fetchMySpeaker(userId: string): Promise<Result<SpeakerRow | null>> {
  if (!z.string().uuid().safeParse(userId).success) {
    return { data: null, error: 'invalid_id' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('speakers')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as SpeakerRow | null) ?? null, error: null };
  } catch (e) {
    return { data: null, error: getSpeakersErrorMessage(e) };
  }
}

/* ── Distinct topics across active speakers (for the real filter dropdown) ── */

export async function fetchTopics(): Promise<Result<string[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('speakers')
      .select('topics')
      .eq('is_active', true);
    if (error) return { data: [], error: error.message };
    const set = new Set<string>();
    for (const row of (data as Array<{ topics: string[] | null }>) ?? []) {
      for (const t of row.topics ?? []) {
        if (t) set.add(t);
      }
    }
    return { data: Array.from(set).sort((a, b) => a.localeCompare(b)), error: null };
  } catch (e) {
    return { data: [], error: getSpeakersErrorMessage(e) };
  }
}

/* ── Become a speaker (real insert, is_active=false = honest under-review) ── */

const becomeSpeakerSchema = z.object({
  user_id: z.string().uuid(),
  full_name: z.string().trim().min(2, 'full_name_required').max(160),
  bio_uz: z.string().trim().min(1, 'bio_required').max(2000),
  topics: z.array(z.string().trim().min(1).max(120)).min(1, 'topics_required').max(20),
  languages: z.array(z.enum(SPEAKER_LANGUAGES)).min(1, 'languages_required'),
  formats: z.array(z.enum(SPEAKER_FORMATS)).min(1, 'formats_required'),
  fee_policy: z.enum(FEE_POLICIES),
  region: z.string().trim().max(120).optional(),
});

export type BecomeSpeakerPayload = z.infer<typeof becomeSpeakerSchema>;

export async function becomeSpeaker(
  payload: BecomeSpeakerPayload,
): Promise<Result<SpeakerRow | null>> {
  const parsed = becomeSpeakerSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_application' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('speakers')
      .insert({
        user_id: parsed.data.user_id,
        full_name: parsed.data.full_name,
        bio: { uz: parsed.data.bio_uz },
        topics: parsed.data.topics,
        languages: parsed.data.languages,
        formats: parsed.data.formats,
        fee_policy: parsed.data.fee_policy,
        region: parsed.data.region ?? null,
        // Honest: pending review. Stays out of the public directory (is_active
        // = true) until an admin activates it.
        is_active: false,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as SpeakerRow, error: null };
  } catch (e) {
    return { data: null, error: getSpeakersErrorMessage(e) };
  }
}

/* ── Optional intro/sample video upload (cv-files, feature-detected) ── */

function safeFileName(name: string): string {
  const cleaned = name.replace(/[^\p{L}\p{N}._-]+/gu, '_').replace(/_+/g, '_');
  return cleaned.length > 0 ? cleaned : 'video';
}

export async function uploadSpeakerVideo(
  userId: string,
  file: File,
): Promise<Result<string | null>> {
  if (!z.string().uuid().safeParse(userId).success) {
    return { data: null, error: 'invalid_id' };
  }
  if (!file || file.size === 0) return { data: null, error: 'empty_file' };
  if (file.size > MAX_VIDEO_BYTES) return { data: null, error: 'file_too_large' };

  const path = `${userId}/speaker/${Date.now()}-${safeFileName(file.name)}`;
  try {
    const uploadOptions = file.type
      ? { upsert: false, contentType: file.type }
      : { upsert: false };
    const { error } = await supabaseAny.storage
      .from(SPEAKER_BUCKET)
      .upload(path, file, uploadOptions);
    if (error) return { data: null, error: error.message };
    return { data: path, error: null };
  } catch (e) {
    return { data: null, error: getSpeakersErrorMessage(e) };
  }
}

/* ── Bookings (real insert; honest "speaker will respond" state) ── */

const createBookingSchema = z.object({
  speaker_id: z.string().uuid(),
  requester_id: z.string().uuid(),
  topic: z.string().trim().min(2, 'topic_required').max(200),
  format: z.enum(SPEAKER_FORMATS),
  organization: z.string().trim().max(200).optional(),
  event_date: z.string().optional(),
  message: z.string().trim().max(2000).optional(),
});

export type CreateBookingPayload = z.infer<typeof createBookingSchema>;

export async function createBooking(
  payload: CreateBookingPayload,
): Promise<Result<SpeakerBookingRow | null>> {
  const parsed = createBookingSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_booking' };
  }
  // Reject unparseable date strings before they hit the DB.
  if (parsed.data.event_date && parsed.data.event_date.length > 0) {
    if (Number.isNaN(Date.parse(parsed.data.event_date))) {
      return { data: null, error: 'invalid_date' };
    }
  }
  try {
    const { data, error } = await supabaseAny
      .from('speaker_bookings')
      .insert({
        speaker_id: parsed.data.speaker_id,
        requester_id: parsed.data.requester_id,
        topic: parsed.data.topic,
        format: parsed.data.format,
        organization: parsed.data.organization ?? null,
        event_date:
          parsed.data.event_date && parsed.data.event_date.length > 0
            ? parsed.data.event_date
            : null,
        message: parsed.data.message ?? null,
        // Honest: the speaker decides. No fabricated acceptance.
        status: 'pending',
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: data as SpeakerBookingRow, error: null };
  } catch (e) {
    return { data: null, error: getSpeakersErrorMessage(e) };
  }
}

/** Bookings the signed-in user has requested. */
export async function fetchMyBookings(requesterId: string): Promise<Result<SpeakerBookingRow[]>> {
  if (!z.string().uuid().safeParse(requesterId).success) {
    return { data: [], error: 'invalid_id' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('speaker_bookings')
      .select('*')
      .eq('requester_id', requesterId)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as SpeakerBookingRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: getSpeakersErrorMessage(e) };
  }
}

/* ── Signed URL helper (for an uploaded sample video, if ever surfaced) ── */

export async function getVideoSignedUrl(path: string): Promise<Result<string | null>> {
  if (!path || path.includes('..')) return { data: null, error: 'invalid_path' };
  try {
    const { data, error } = await supabaseAny.storage
      .from(SPEAKER_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
    if (error) return { data: null, error: error.message };
    return { data: data?.signedUrl ?? null, error: data?.signedUrl ? null : 'no_url' };
  } catch (e) {
    return { data: null, error: getSpeakersErrorMessage(e) };
  }
}
