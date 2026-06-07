/**
 * Culture & Arts data layer.
 *
 * All reads/writes go through PostgREST-exposed bridge views in the public
 * schema (security_invoker + RLS-scoped), mirroring the established usl_*
 * bridge-view pattern. Catalogue tables are public-read; enrollments and
 * registrations are user-scoped (user_id = auth.uid()).
 *
 * Public bridge views used (already present in DB; no migration required):
 *  - cul_events                (public read)
 *  - cul_virtual_tours         (public read)
 *  - cul_artworks              (public read)
 *  - cul_artists               (public read)
 *  - cul_films                 (public read)
 *  - cul_workshops             (public read)
 *  - cul_event_registrations   (select/insert/delete: own rows)
 *  - cul_workshop_enrollments  (select/insert/delete: own rows)
 *
 * No fabricated rows or metrics — every value is read from the seeded DB and
 * UI surfaces honest empty/error states when reads fail or return nothing.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';
import type { LocalizedText } from './localized';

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

/* ── Row types (mirror the bridge-view columns) ── */

export interface EventRow {
  id: string;
  slug: string;
  name: LocalizedText | null;
  description: LocalizedText | null;
  event_type: string | null;
  start_at: string | null;
  end_at: string | null;
  location: string | null;
  venue_name: string | null;
  is_free: boolean | null;
  ticket_price_uzs: number | null;
  ticket_url: string | null;
  accessibility_features: string[] | null;
  has_sign_language: boolean | null;
  has_audio_description: boolean | null;
  has_braille_program: boolean | null;
  has_wheelchair_access: boolean | null;
  has_quiet_room: boolean | null;
  has_loop_system: boolean | null;
  organizer: string | null;
  max_capacity: number | null;
  registered_count: number | null;
}

export interface VirtualTourRow {
  id: string;
  museum_name: LocalizedText | null;
  location: string | null;
  description: LocalizedText | null;
  tour_url: string | null;
  thumbnail_url: string | null;
  duration_minutes: number | null;
  features: string[] | null;
  languages: string[] | null;
  has_3d_tour: boolean | null;
  has_audio_guide: boolean | null;
  has_braille_catalog: boolean | null;
  artifact_count: number | null;
  tour_count: number | null;
  rating: number | string | null;
}

export interface ArtworkAccessibility {
  has_tactile_version?: boolean;
  has_audio_description?: boolean;
  audio_languages?: string[];
}

export interface ArtworkRow {
  id: string;
  title: LocalizedText | null;
  artist_id: string | null;
  medium: string | null;
  category: string | null;
  description: LocalizedText | null;
  year_created: number | null;
  dimensions: string | null;
  image_url: string | null;
  thumbnail_url: string | null;
  price_uzs: number | null;
  is_for_sale: boolean | null;
  accessibility_features: ArtworkAccessibility | null;
}

export interface ArtistRow {
  id: string;
  full_name: string;
  photo_url: string | null;
  art_form: string | null;
  /** Self-declared accessibility/medical context, present in the public bio. May be null. */
  disability_type: string | null;
  bio: LocalizedText | null;
  website_url: string | null;
  social_links: Record<string, string> | null;
  artwork_count: number | null;
  award_count: number | null;
  exhibition_count: number | null;
  is_verified: boolean | null;
}

export interface FilmRow {
  id: string;
  title: LocalizedText | null;
  director: string | null;
  year: number | null;
  genre: string | null;
  duration_minutes: number | null;
  description: LocalizedText | null;
  poster_url: string | null;
  stream_url: string | null;
  rating: number | string | null;
  has_subtitles: boolean | null;
  has_audio_description: boolean | null;
  has_sign_language: boolean | null;
  has_open_captions: boolean | null;
  subtitle_languages: string[] | null;
  content_warnings: string[] | null;
}

export interface WorkshopRow {
  id: string;
  title: LocalizedText | null;
  trainer_name: string | null;
  description: LocalizedText | null;
  art_form: string | null;
  location: string | null;
  is_online: boolean | null;
  schedule: string | null;
  time_slot: string | null;
  duration_minutes: number | null;
  max_participants: number | null;
  current_enrolled: number | null;
  is_free: boolean | null;
  price_uzs: number | null;
  suitable_disabilities: string[] | null;
  adaptive_tools_provided: boolean | null;
}

export interface EnrollmentRow {
  workshop_id: string;
  user_id: string;
  enrolled_at: string;
  status: string | null;
}

export interface RegistrationRow {
  event_id: string;
  user_id: string;
  registered_at: string;
  accessibility_needs: string[] | null;
}

/* ── Catalogue reads (public) ── */

export async function fetchEvents(): Promise<Result<EventRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_events')
      .select('*')
      .order('start_at', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as EventRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchVirtualTours(): Promise<Result<VirtualTourRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_virtual_tours')
      .select('*')
      .order('rating', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as VirtualTourRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchArtworks(): Promise<Result<ArtworkRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_artworks')
      .select('*')
      .order('year_created', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as ArtworkRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchArtists(): Promise<Result<ArtistRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_artists')
      .select('*')
      .order('full_name', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as ArtistRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchFilms(): Promise<Result<FilmRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_films')
      .select('*')
      .order('year', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as FilmRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchWorkshops(): Promise<Result<WorkshopRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_workshops')
      .select('*')
      .order('title', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as WorkshopRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── Workshop enrollments (user-scoped) ── */

export async function fetchMyEnrollments(userId: string): Promise<Result<EnrollmentRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_workshop_enrollments')
      .select('*')
      .eq('user_id', userId);
    if (error) return { data: [], error: error.message };
    return { data: (data as EnrollmentRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const enrollSchema = z.object({
  workshop_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type EnrollPayload = z.infer<typeof enrollSchema>;

export async function enrollInWorkshop(payload: EnrollPayload): Promise<Result<boolean>> {
  const parsed = enrollSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid enrollment' };
  }
  try {
    const { error } = await supabaseAny.from('cul_workshop_enrollments').insert({
      workshop_id: parsed.data.workshop_id,
      user_id: parsed.data.user_id,
      status: 'active',
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

export async function unenrollFromWorkshop(payload: EnrollPayload): Promise<Result<boolean>> {
  const parsed = enrollSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid enrollment' };
  }
  try {
    const { error } = await supabaseAny
      .from('cul_workshop_enrollments')
      .delete()
      .eq('workshop_id', parsed.data.workshop_id)
      .eq('user_id', parsed.data.user_id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Event registrations (user-scoped) ── */

export async function fetchMyRegistrations(userId: string): Promise<Result<RegistrationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('cul_event_registrations')
      .select('*')
      .eq('user_id', userId);
    if (error) return { data: [], error: error.message };
    return { data: (data as RegistrationRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const registerSchema = z.object({
  event_id: z.string().uuid(),
  user_id: z.string().uuid(),
  accessibility_needs: z.array(z.string()).optional(),
});

export type RegisterPayload = z.infer<typeof registerSchema>;

export async function registerForEvent(payload: RegisterPayload): Promise<Result<boolean>> {
  const parsed = registerSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid registration' };
  }
  try {
    const { error } = await supabaseAny.from('cul_event_registrations').insert({
      event_id: parsed.data.event_id,
      user_id: parsed.data.user_id,
      accessibility_needs: parsed.data.accessibility_needs ?? null,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

const cancelRegistrationSchema = z.object({
  event_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type CancelRegistrationPayload = z.infer<typeof cancelRegistrationSchema>;

export async function cancelEventRegistration(
  payload: CancelRegistrationPayload,
): Promise<Result<boolean>> {
  const parsed = cancelRegistrationSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid registration' };
  }
  try {
    const { error } = await supabaseAny
      .from('cul_event_registrations')
      .delete()
      .eq('event_id', parsed.data.event_id)
      .eq('user_id', parsed.data.user_id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}
