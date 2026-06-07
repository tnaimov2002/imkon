/**
 * IMKON Sayohat (tourism) data layer.
 *
 * All reads/writes go through PostgREST-exposed bridge views in the public
 * schema (security_invoker=true, RLS-scoped), mirroring the established
 * cul_ / usl_ bridge-view pattern. Catalogue tables are public-read; bookings
 * are user-scoped (tourism.bookings RLS: auth.uid() = user_id on both SELECT
 * and INSERT WITH CHECK).
 *
 * Public bridge views used (already present in DB; no migration required):
 *  - tour_destinations    (public read)
 *  - tour_hotels          (public read)
 *  - tour_transport       (public read)
 *  - tour_travel_guides   (public read)
 *  - tour_bookings        (select/insert: own rows)
 *
 * No fabricated rows or metrics — every value is read from the seeded DB and the
 * UI surfaces honest empty/error states when reads fail or return nothing.
 * Seeded download_url values are NULL, so PDF actions stay honestly disabled
 * rather than linking to fabricated files.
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

export interface DestinationRow {
  id: string;
  slug: string;
  name: LocalizedText | null;
  description: LocalizedText | null;
  category: string | null;
  location: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
  accessibility_features: string[] | null;
  images: unknown;
  rating: number | string | null;
  review_count: number | null;
  created_at: string | null;
}

export interface ContactInfo {
  phone?: string | null;
  email?: string | null;
}

export interface HotelRow {
  id: string;
  name: LocalizedText | null;
  location: string | null;
  stars: number | null;
  price_per_night: number | null;
  accessible_rooms: number | null;
  accessibility_features: string[] | null;
  latitude: number | string | null;
  longitude: number | string | null;
  images: unknown;
  rating: number | string | null;
  review_count: number | null;
  contact_info: ContactInfo | null;
  booking_url: string | null;
  created_at: string | null;
}

export interface TransportRow {
  id: string;
  name: LocalizedText | null;
  transport_type: string | null;
  description: LocalizedText | null;
  route: string | null;
  accessibility_features: string[] | null;
  price_uzs: number | null;
  schedule: Record<string, unknown> | null;
  contact_info: ContactInfo | null;
  available: boolean | null;
}

export interface TravelGuideRow {
  id: string;
  title: LocalizedText | null;
  location: string | null;
  description: LocalizedText | null;
  content: unknown;
  page_count: number | null;
  download_url: string | null;
  topics: string[] | null;
  images: unknown;
  created_at: string | null;
}

export interface BookingRow {
  id: string;
  user_id: string;
  hotel_id: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number | null;
  accessibility_needs: string[] | null;
  status: string | null;
  total_uzs: number | null;
  created_at: string | null;
}

/* ── Catalogue reads (public) ── */

export async function fetchDestinations(): Promise<Result<DestinationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('tour_destinations')
      .select('*')
      .order('rating', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as DestinationRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchHotels(): Promise<Result<HotelRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('tour_hotels')
      .select('*')
      .order('rating', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as HotelRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchTransport(): Promise<Result<TransportRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('tour_transport')
      .select('*')
      .order('transport_type', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as TransportRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchTravelGuides(): Promise<Result<TravelGuideRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('tour_travel_guides')
      .select('*')
      .order('location', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as TravelGuideRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── Bookings (user-scoped) ── */

export async function fetchMyBookings(userId: string): Promise<Result<BookingRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('tour_bookings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as BookingRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/**
 * Booking input schema. Dates are ISO yyyy-mm-dd strings (HTML date inputs).
 * check_out must be strictly after check_in; guests is bounded; accessibility
 * needs is an optional list of stable codes.
 */
export const bookingSchema = z
  .object({
    hotel_id: z.string().uuid(),
    user_id: z.string().uuid(),
    check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid_check_in'),
    check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid_check_out'),
    guests: z.number().int().min(1).max(20),
    accessibility_needs: z.array(z.string()).optional(),
  })
  .refine((v) => new Date(v.check_out) > new Date(v.check_in), {
    message: 'checkout_after_checkin',
    path: ['check_out'],
  });

export type BookingPayload = z.infer<typeof bookingSchema>;

/** Inclusive-night count between two yyyy-mm-dd dates (>= 1 when valid). */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  if (Number.isNaN(ms) || ms <= 0) return 0;
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

/**
 * Create a real, user-scoped booking via the tour_bookings bridge view.
 * total_uzs is computed server-side-equivalent from price_per_night × nights and
 * stored honestly; status defaults to 'pending' (operator will confirm).
 */
export async function createBooking(
  payload: BookingPayload,
  pricePerNight: number | null,
): Promise<Result<BookingRow | null>> {
  const parsed = bookingSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_booking' };
  }
  const nights = nightsBetween(parsed.data.check_in, parsed.data.check_out);
  const total =
    pricePerNight !== null && pricePerNight !== undefined && nights > 0
      ? pricePerNight * nights
      : null;
  try {
    const { data, error } = await supabaseAny
      .from('tour_bookings')
      .insert({
        hotel_id: parsed.data.hotel_id,
        user_id: parsed.data.user_id,
        check_in: parsed.data.check_in,
        check_out: parsed.data.check_out,
        guests: parsed.data.guests,
        accessibility_needs: parsed.data.accessibility_needs ?? null,
        total_uzs: total,
        status: 'pending',
      })
      .select('*')
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as BookingRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}
