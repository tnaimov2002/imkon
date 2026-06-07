/**
 * Housing data layer.
 *
 * All reads/writes go through PostgREST-exposed public bridge views over the
 * `housing.*` schema, mirroring the established bridge-view pattern used by
 * other IMKON modules. Catalogue tables are public-read; favorites and
 * inquiries are user-scoped (user_id = auth.uid()) and enforced by base-table
 * RLS. We use the sanctioned `supabaseAny` escape hatch because the `hou_*`
 * views are not in the generated public-schema types.
 *
 * Public bridge views used (already present in DB; no migration required):
 *  - hou_properties           (public read)
 *  - hou_adaptation_services  (public read)
 *  - hou_favorites            (select/insert/delete: own rows)
 *  - hou_inquiries            (select/insert: own rows)
 *
 * No fabricated rows, contacts, or metrics — every value is read from the
 * seeded DB and the UI surfaces honest empty/error states when reads fail or
 * return nothing. Inquiries never claim a reply was sent; they are created with
 * status 'pending' and the UI shows an honest "the owner will respond" note.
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

export interface PropertyRow {
  id: string;
  slug: string;
  title: LocalizedText | null;
  description: LocalizedText | null;
  property_type: string | null;
  listing_type: string | null; // 'rent' | 'sale'
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  rooms: number | null;
  area_sqm: number | null;
  floor: string | null;
  price_uzs: number | null;
  price_type: string | null; // 'monthly' | 'total'
  accessibility_features: string[] | null;
  has_elevator: boolean | null;
  has_ramp: boolean | null;
  has_wide_doors: boolean | null;
  has_accessible_bathroom: boolean | null;
  has_parking: boolean | null;
  images: string[] | null;
  contact_phone: string | null;
  contact_name: string | null;
  rating: number | string | null;
  review_count: number | null;
  verified: boolean | null;
  available: boolean | null;
}

export interface AdaptationServiceRow {
  id: string;
  title: LocalizedText | null;
  description: LocalizedText | null;
  service_type: string | null;
  price_from: number | null;
  duration_days: string | null;
  provider_name: string | null;
  provider_phone: string | null;
  warranty_months: number | null;
  subsidy_eligible: boolean | null;
  rating: number | string | null;
  review_count: number | null;
}

export interface FavoriteRow {
  user_id: string;
  property_id: string;
  created_at: string;
}

export interface InquiryRow {
  id: string;
  user_id: string;
  property_id: string | null;
  service_id: string | null;
  message: string | null;
  status: string | null;
  created_at: string;
}

/* ── Catalogue reads (public) ── */

export async function fetchProperties(): Promise<Result<PropertyRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('hou_properties')
      .select('*')
      .eq('available', true)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as PropertyRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchAdaptationServices(): Promise<Result<AdaptationServiceRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('hou_adaptation_services')
      .select('*')
      .order('price_from', { ascending: true });
    if (error) return { data: [], error: error.message };
    return { data: (data as AdaptationServiceRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── Favorites (user-scoped) ── */

export async function fetchMyFavorites(userId: string): Promise<Result<FavoriteRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('hou_favorites')
      .select('*')
      .eq('user_id', userId);
    if (error) return { data: [], error: error.message };
    return { data: (data as FavoriteRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const favoriteSchema = z.object({
  property_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type FavoritePayload = z.infer<typeof favoriteSchema>;

export async function addFavorite(payload: FavoritePayload): Promise<Result<boolean>> {
  const parsed = favoriteSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid favorite' };
  }
  try {
    const { error } = await supabaseAny.from('hou_favorites').insert({
      property_id: parsed.data.property_id,
      user_id: parsed.data.user_id,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

export async function removeFavorite(payload: FavoritePayload): Promise<Result<boolean>> {
  const parsed = favoriteSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'Invalid favorite' };
  }
  try {
    const { error } = await supabaseAny
      .from('hou_favorites')
      .delete()
      .eq('property_id', parsed.data.property_id)
      .eq('user_id', parsed.data.user_id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Inquiries (user-scoped) ── */

export async function fetchMyInquiries(userId: string): Promise<Result<InquiryRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('hou_inquiries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as InquiryRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/**
 * An inquiry targets exactly one of a property or a service. The message is
 * trimmed and length-bounded. Both target ids are optional individually, but at
 * least one must be present (enforced by `.refine`).
 */
const inquirySchema = z
  .object({
    user_id: z.string().uuid(),
    property_id: z.string().uuid().optional(),
    service_id: z.string().uuid().optional(),
    message: z
      .string()
      .trim()
      .min(5, 'message_too_short')
      .max(1000, 'message_too_long'),
  })
  .refine((v) => Boolean(v.property_id) || Boolean(v.service_id), {
    message: 'target_required',
  });

export type InquiryPayload = z.infer<typeof inquirySchema>;

export async function createInquiry(payload: InquiryPayload): Promise<Result<InquiryRow | null>> {
  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid inquiry' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('hou_inquiries')
      .insert({
        user_id: parsed.data.user_id,
        property_id: parsed.data.property_id ?? null,
        service_id: parsed.data.service_id ?? null,
        message: parsed.data.message,
        status: 'pending',
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as InquiryRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}
