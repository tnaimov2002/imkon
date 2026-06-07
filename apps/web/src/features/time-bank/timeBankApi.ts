/**
 * Time Bank data layer.
 *
 * All reads/writes go through the user-scoped `public.time_bank_*` tables using
 * the sanctioned `supabaseAny` escape hatch (these tables are not in the
 * generated public-schema types). Every operation is RLS-enforced:
 *
 *  - time_bank_accounts        (ALL: auth.uid() = user_id)  — balance card
 *  - time_bank_transactions    (SELECT: from/to me; INSERT: from_user_id = me)
 *  - time_bank_offers          (SELECT: open OR own OR matched_with=me;
 *                               INSERT/UPDATE: own)          — offers/requests board
 *  - time_bank_circles         (SELECT: is_active; INSERT: created_by = me)
 *  - time_bank_circle_members  (ALL: user_id = me)           — join/leave
 *  - notifications             (INSERT/SELECT: user_id = me) — self-notify only
 *  - user_profiles             (public read)                 — author display names
 *
 * Honesty constraints baked in:
 *  - No fabricated rows/balances/people. Empty/error states are surfaced by the UI.
 *  - notifications RLS only permits inserting a row for the *current* user, so we
 *    notify ourselves (the actor) and CANNOT notify the counterparty from the
 *    client. The UI states this limitation plainly rather than implying both
 *    sides were notified. See `notifySelf`.
 *  - Matching an offer/request sets status='matched' + matched_with, and records
 *    the time-bank transaction only on completion (handled by future server-side
 *    settlement); we do not silently mutate balances client-side.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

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

/* ── Domain constants ── */

export const OFFER_CATEGORIES = [
  'errands',
  'companionship',
  'skills',
  'transport',
  'household',
  'digital_help',
  'other',
] as const;
export type OfferCategory = (typeof OFFER_CATEGORIES)[number];

export const OFFER_KINDS = ['offer', 'request'] as const;
export type OfferKind = (typeof OFFER_KINDS)[number];

export const OFFER_STATUSES = ['open', 'matched', 'completed', 'cancelled'] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];

/* ── Row types (mirror the table columns) ── */

export interface AccountRow {
  id: string;
  user_id: string;
  balance_hours: number | string | null;
  total_earned: number | string | null;
  total_spent: number | string | null;
  created_at: string | null;
}

export interface TransactionRow {
  id: string;
  from_user_id: string | null;
  to_user_id: string | null;
  hours: number | string;
  service_description: string | null;
  category: string | null;
  status: string | null;
  completed_at: string | null;
  created_at: string | null;
}

export interface OfferRow {
  id: string;
  user_id: string;
  kind: OfferKind;
  title: string;
  description: string | null;
  category: OfferCategory;
  hours_estimate: number | string;
  region: string | null;
  status: OfferStatus;
  matched_with: string | null;
  created_at: string;
}

export interface CircleRow {
  id: string;
  name: string;
  description: string | null;
  region: string | null;
  member_count: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
}

export interface CircleMemberRow {
  circle_id: string;
  user_id: string;
  joined_at: string;
}

export interface ProfileLite {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  region: string | null;
}

/* ── Account (user-scoped) ── */

/**
 * Reads the current user's time-bank account. Returns null (not an error) when
 * the user has no account row yet — the UI renders a zero-balance honest state.
 */
export async function fetchMyAccount(userId: string): Promise<Result<AccountRow | null>> {
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_accounts')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as AccountRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Transactions (user-scoped) ── */

export async function fetchMyTransactions(
  userId: string,
  limit = 10,
): Promise<Result<TransactionRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_transactions')
      .select('*')
      .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return { data: [], error: error.message };
    return { data: (data as TransactionRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── Offers / requests board ── */

/**
 * Lists offers or requests. By default lists open boards plus the user's own
 * non-open rows (RLS already restricts visibility to open / own / matched-to-me).
 */
export async function fetchOffers(kind: OfferKind): Promise<Result<OfferRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_offers')
      .select('*')
      .eq('kind', kind)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as OfferRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const createOfferSchema = z.object({
  user_id: z.string().uuid(),
  kind: z.enum(OFFER_KINDS),
  title: z.string().trim().min(3, 'title_too_short').max(120, 'title_too_long'),
  description: z.string().trim().max(1000, 'description_too_long').optional(),
  category: z.enum(OFFER_CATEGORIES),
  hours_estimate: z.coerce.number().positive('hours_invalid').max(40, 'hours_too_large'),
  region: z.string().trim().max(120).optional(),
});

export type CreateOfferPayload = z.infer<typeof createOfferSchema>;

export async function createOffer(
  payload: CreateOfferPayload,
): Promise<Result<OfferRow | null>> {
  const parsed = createOfferSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_offer' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_offers')
      .insert({
        user_id: parsed.data.user_id,
        kind: parsed.data.kind,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        category: parsed.data.category,
        hours_estimate: parsed.data.hours_estimate,
        region: parsed.data.region ?? null,
        status: 'open',
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data: (data as OfferRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const matchOfferSchema = z.object({
  offer_id: z.string().uuid(),
  matched_with: z.string().uuid(),
});

export type MatchOfferPayload = z.infer<typeof matchOfferSchema>;

/**
 * Records that the current user (matched_with) has requested / accepted a listing.
 *
 * RLS note: UPDATE on time_bank_offers is restricted to the listing *owner*.
 * A counterparty therefore cannot flip another person's row to 'matched' from
 * the client; this function succeeds only when the caller owns the row (e.g.
 * the owner confirming a match) — the UI exposes this honestly. When the actor
 * is not the owner the update affects zero rows and we report that plainly.
 */
export async function matchOffer(payload: MatchOfferPayload): Promise<Result<OfferRow | null>> {
  const parsed = matchOfferSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_match' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_offers')
      .update({ status: 'matched', matched_with: parsed.data.matched_with })
      .eq('id', parsed.data.offer_id)
      .eq('status', 'open')
      .select()
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as OfferRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

const updateOfferStatusSchema = z.object({
  offer_id: z.string().uuid(),
  status: z.enum(OFFER_STATUSES),
});

export async function updateOfferStatus(
  offerId: string,
  status: OfferStatus,
): Promise<Result<OfferRow | null>> {
  const parsed = updateOfferStatusSchema.safeParse({ offer_id: offerId, status });
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid_status' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_offers')
      .update({ status: parsed.data.status })
      .eq('id', parsed.data.offer_id)
      .select()
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data as OfferRow) ?? null, error: null };
  } catch (e) {
    return { data: null, error: errMessage(e) };
  }
}

/* ── Circles ── */

export async function fetchCircles(): Promise<Result<CircleRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_circles')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as CircleRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

export async function fetchMyCircleMemberships(
  userId: string,
): Promise<Result<CircleMemberRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('time_bank_circle_members')
      .select('*')
      .eq('user_id', userId);
    if (error) return { data: [], error: error.message };
    return { data: (data as CircleMemberRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

const circleMemberSchema = z.object({
  circle_id: z.string().uuid(),
  user_id: z.string().uuid(),
});

export type CircleMemberPayload = z.infer<typeof circleMemberSchema>;

export async function joinCircle(payload: CircleMemberPayload): Promise<Result<boolean>> {
  const parsed = circleMemberSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid_circle' };
  }
  try {
    const { error } = await supabaseAny.from('time_bank_circle_members').insert({
      circle_id: parsed.data.circle_id,
      user_id: parsed.data.user_id,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

export async function leaveCircle(payload: CircleMemberPayload): Promise<Result<boolean>> {
  const parsed = circleMemberSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid_circle' };
  }
  try {
    const { error } = await supabaseAny
      .from('time_bank_circle_members')
      .delete()
      .eq('circle_id', parsed.data.circle_id)
      .eq('user_id', parsed.data.user_id);
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Profiles (author display, public read) ── */

export async function fetchProfiles(ids: string[]): Promise<Result<Record<string, ProfileLite>>> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (unique.length === 0) return { data: {}, error: null };
  try {
    const { data, error } = await supabaseAny
      .from('user_profiles')
      .select('id, full_name, avatar_url, region')
      .in('id', unique);
    if (error) return { data: {}, error: error.message };
    const map: Record<string, ProfileLite> = {};
    for (const row of (data as ProfileLite[]) ?? []) map[row.id] = row;
    return { data: map, error: null };
  } catch (e) {
    return { data: {}, error: errMessage(e) };
  }
}

/* ── Notifications (self-insert only — honest limitation) ── */

const notifySchema = z.object({
  user_id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().max(500),
  type: z.string().trim().max(40).default('info'),
  action_url: z.string().trim().max(300).optional(),
});

export type NotifyPayload = z.infer<typeof notifySchema>;

/**
 * Inserts a notification for the *current* user only (RLS: user_id = auth.uid()).
 * Used to give the actor a durable record of their own action. The counterparty
 * is NOT notified from the client — that requires a server-side function.
 */
export async function notifySelf(payload: NotifyPayload): Promise<Result<boolean>> {
  const parsed = notifySchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid_notification' };
  }
  try {
    const { error } = await supabaseAny.from('notifications').insert({
      user_id: parsed.data.user_id,
      title: parsed.data.title,
      body: parsed.data.body,
      type: parsed.data.type,
      action_url: parsed.data.action_url ?? null,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Numeric helpers ── */

/** Coerce a numeric/string DB value to a finite number (defaults to 0). */
export function toNum(value: number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}
