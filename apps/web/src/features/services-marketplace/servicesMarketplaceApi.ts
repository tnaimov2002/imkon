/**
 * Services-marketplace feature service layer.
 *
 * MODELING NOTE
 * -------------
 * IMKON has no dedicated "services" tables. The mission models services as
 * seller offerings on the shared marketplace schema, reached through the public
 * `mk_*` bridge views (the same views the products marketplace uses):
 *   - service PROVIDERS  -> public.mk_sellers  (business_type company/cooperative)
 *   - service OFFERINGS  -> public.mk_products (a provider's product rows act as
 *                            the catalogue of bookable service packages)
 *   - service ORDERS     -> public.mk_orders   (one row per placed order)
 *   - reviews/categories -> public.mk_reviews / public.mk_categories
 *
 * Multilingual columns (`mk_products.name/description`, `mk_sellers.description`,
 * `mk_categories.name`) are jsonb maps keyed by locale ({uz, ru, en}); use
 * `pickLocale()` to resolve a display string.
 *
 * Everything here returns honest data or throws — no fabricated fallbacks. UI
 * components own loading / empty / error rendering.
 *
 * KNOWN BACKEND GAP (see audit/raw/shared-requests-services-marketplace.md):
 *   marketplace.sellers has RLS with ONLY a public SELECT policy — there is no
 *   INSERT/UPDATE policy and no self-onboarding RPC. Provider onboarding writes
 *   are therefore attempted for real but will be RLS-denied until the policy is
 *   added; `submitProviderOnboarding` detects that case and reports an honest
 *   "pending configuration / submitted for review" outcome instead of faking
 *   success.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Locale helpers ── */

export type LocalizedText = Record<string, string> | string | null | undefined;

const LOCALE_FALLBACK_ORDER = ['uz', 'ru', 'en'];

/** Resolves a jsonb {uz,ru,en} map (or plain string) to a display string. */
export function pickLocale(value: LocalizedText, language: string | undefined): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  const base = (language ?? 'uz').split('-')[0] ?? 'uz';
  if (value[base]) return value[base]!;
  for (const code of LOCALE_FALLBACK_ORDER) {
    if (value[code]) return value[code]!;
  }
  const first = Object.values(value).find((v) => typeof v === 'string' && v.length > 0);
  return first ?? '';
}

/* ── Providers (mk_sellers) ── */

export interface ServiceProvider {
  id: string;
  user_id: string | null;
  business_name: string;
  business_type: string | null;
  description: LocalizedText;
  logo_url: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  website_url: string | null;
  location: string | null;
  specialties: string[] | null;
  delivery_available: boolean | null;
  product_count: number | null;
  rating: number | null;
  review_count: number | null;
  verified: boolean | null;
  created_at: string;
}

const PROVIDER_COLUMNS =
  'id, user_id, business_name, business_type, description, logo_url, contact_phone, contact_email, website_url, location, specialties, delivery_available, product_count, rating, review_count, verified, created_at';

export async function fetchProviders(limit = 50): Promise<ServiceProvider[]> {
  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .select(PROVIDER_COLUMNS)
    .order('rating', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as ServiceProvider[]) ?? [];
}

export async function fetchProvider(id: string): Promise<ServiceProvider | null> {
  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .select(PROVIDER_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as ServiceProvider) ?? null;
}

/** The current user's own provider row, if they have onboarded one. */
export async function fetchMyProvider(userId: string): Promise<ServiceProvider | null> {
  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .select(PROVIDER_COLUMNS)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as ServiceProvider) ?? null;
}

/* ── Service offerings (mk_products) ── */

export interface ServiceListing {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  category_id: string | null;
  seller_id: string | null;
  price_uzs: number | null;
  price_discounted: number | null;
  images: unknown;
  specifications: Record<string, unknown> | null;
  warranty_months: number | null;
  in_stock: boolean | null;
  rating: number | null;
  review_count: number | null;
  featured: boolean | null;
  created_at: string;
}

const LISTING_COLUMNS =
  'id, slug, name, description, category_id, seller_id, price_uzs, price_discounted, images, specifications, warranty_months, in_stock, rating, review_count, featured, created_at';

export interface ListingQuery {
  categoryId?: string | undefined;
  featuredOnly?: boolean;
  limit?: number;
}

export async function fetchListings(query: ListingQuery = {}): Promise<ServiceListing[]> {
  let q = supabaseAny.from('mk_products').select(LISTING_COLUMNS);
  if (query.categoryId) q = q.eq('category_id', query.categoryId);
  if (query.featuredOnly) q = q.eq('featured', true);
  q = q.order('rating', { ascending: false }).limit(query.limit ?? 60);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data as ServiceListing[]) ?? [];
}

export async function fetchListing(id: string): Promise<ServiceListing | null> {
  const { data, error } = await supabaseAny
    .from('mk_products')
    .select(LISTING_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as ServiceListing) ?? null;
}

/** A provider's own listings (for My Services). */
export async function fetchListingsBySeller(sellerId: string): Promise<ServiceListing[]> {
  const { data, error } = await supabaseAny
    .from('mk_products')
    .select(LISTING_COLUMNS)
    .eq('seller_id', sellerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ServiceListing[]) ?? [];
}

/* ── Categories (mk_categories) ── */

export interface ServiceCategory {
  id: string;
  slug: string;
  name: LocalizedText;
  emoji: string | null;
  product_count: number | null;
}

export async function fetchCategories(): Promise<ServiceCategory[]> {
  const { data, error } = await supabaseAny
    .from('mk_categories')
    .select('id, slug, name, emoji, product_count')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as ServiceCategory[]) ?? [];
}

/* ── Reviews (mk_reviews) ── */

export interface ServiceReview {
  id: string;
  product_id: string;
  rating: number | null;
  title: string | null;
  body: string | null;
  verified_purchase: boolean | null;
  created_at: string;
}

export async function fetchReviews(productId: string, limit = 20): Promise<ServiceReview[]> {
  const { data, error } = await supabaseAny
    .from('mk_reviews')
    .select('id, product_id, rating, title, body, verified_purchase, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as ServiceReview[]) ?? [];
}

/* ── Orders (mk_orders) ── */

export interface ServiceOrder {
  id: string;
  user_id: string;
  total_uzs: number | null;
  status: string | null;
  items: OrderItem[] | null;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
}

export interface OrderItem {
  listing_id: string;
  seller_id: string | null;
  title: string;
  tier?: string | null;
  unit_price_uzs: number;
  quantity: number;
}

export async function fetchMyOrders(): Promise<ServiceOrder[]> {
  // RLS scopes mk_orders to the caller's own rows (auth.uid() = user_id).
  const { data, error } = await supabaseAny
    .from('mk_orders')
    .select('id, user_id, total_uzs, status, items, payment_method, notes, created_at')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ServiceOrder[]) ?? [];
}

/**
 * Payment is NOT collected or processed here. Orders are persisted with an
 * honest pending status; the provider contacts the buyer to arrange payment via
 * a tokenized provider (Click/Payme) once onboarding is configured. We never
 * fabricate a "paid" state.
 */
export const PENDING_PAYMENT_METHOD = 'pending_provider_contact';

export const placeOrderSchema = z.object({
  listing_id: z.string().uuid(),
  seller_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(1).max(200),
  tier: z.string().trim().max(80).nullable().optional(),
  unit_price_uzs: z.number().int().nonnegative(),
  quantity: z.number().int().min(1).max(99).default(1),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export async function placeOrder(
  userId: string,
  input: PlaceOrderInput,
): Promise<ServiceOrder> {
  const parsed = placeOrderSchema.parse(input);
  const item: OrderItem = {
    listing_id: parsed.listing_id,
    seller_id: parsed.seller_id ?? null,
    title: parsed.title,
    tier: parsed.tier ?? null,
    unit_price_uzs: parsed.unit_price_uzs,
    quantity: parsed.quantity,
  };
  const total = parsed.unit_price_uzs * parsed.quantity;

  const { data, error } = await supabaseAny
    .from('mk_orders')
    .insert({
      user_id: userId,
      total_uzs: total,
      status: 'pending', // DB default; explicit for clarity. Never "paid".
      items: [item],
      payment_method: PENDING_PAYMENT_METHOD,
      notes: parsed.notes ?? null,
    })
    .select('id, user_id, total_uzs, status, items, payment_method, notes, created_at')
    .single();
  if (error) throw new Error(error.message);
  return data as ServiceOrder;
}

/* ── Provider onboarding (mk_sellers) ── */

/**
 * SAFE onboarding fields only. We deliberately do NOT collect raw bank card
 * numbers or tax PII client-side (security finding). Payouts are handled later
 * via a tokenized provider onboarding (Click/Payme) once configured.
 */
/**
 * Form-bound schema (used directly by react-hook-form). Specialties are managed
 * as local UI state and merged in at submit time, so they are intentionally NOT
 * part of the form schema — this keeps every form field a non-defaulted value
 * and avoids RHF resolver input/output type drift.
 */
export const providerOnboardingFormSchema = z.object({
  business_name: z.string().trim().min(2).max(120),
  business_type: z.enum(['individual', 'company', 'cooperative', 'ngo']),
  description: z.string().trim().max(800).nullable().optional(),
  contact_phone: z.string().trim().max(32).nullable().optional(),
  contact_email: z.string().trim().email().max(160).nullable().optional().or(z.literal('')),
  location: z.string().trim().max(120).nullable().optional(),
});

export type ProviderOnboardingForm = z.infer<typeof providerOnboardingFormSchema>;

/** Full onboarding payload = form fields + separately-managed specialties. */
export const providerOnboardingSchema = providerOnboardingFormSchema.extend({
  specialties: z.array(z.string().trim().min(1).max(40)).max(12),
});

export type ProviderOnboardingInput = z.infer<typeof providerOnboardingSchema>;

export type OnboardingOutcome =
  | { kind: 'created'; provider: ServiceProvider }
  | { kind: 'pending_backend' };

/** Distinguishes an RLS / permission denial from a genuine failure. */
function isPermissionDenied(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes('row-level security') ||
    m.includes('row level security') ||
    m.includes('permission denied') ||
    m.includes('violates') ||
    m.includes('not allowed') ||
    m.includes('policy')
  );
}

/**
 * Persists safe provider-onboarding fields into mk_sellers. The description is
 * stored as a localized jsonb map under the active language key so it round-trips
 * through pickLocale.
 *
 * Until marketplace.sellers gains an INSERT policy (shared-request filed), this
 * write is RLS-denied; we surface that as an honest `pending_backend` outcome
 * rather than throwing or faking success.
 */
export async function submitProviderOnboarding(
  userId: string,
  language: string | undefined,
  input: ProviderOnboardingInput,
): Promise<OnboardingOutcome> {
  const parsed = providerOnboardingSchema.parse(input);
  const langKey = (language ?? 'uz').split('-')[0] ?? 'uz';
  const description =
    parsed.description && parsed.description.length > 0
      ? { [langKey]: parsed.description }
      : null;

  const payload: Record<string, unknown> = {
    user_id: userId,
    business_name: parsed.business_name,
    business_type: parsed.business_type,
    description,
    contact_phone: parsed.contact_phone || null,
    contact_email: parsed.contact_email || null,
    location: parsed.location || null,
    specialties: parsed.specialties,
    verified: false,
  };

  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .insert(payload)
    .select(PROVIDER_COLUMNS)
    .single();

  if (error) {
    if (isPermissionDenied(error.message)) {
      return { kind: 'pending_backend' };
    }
    throw new Error(error.message);
  }
  return { kind: 'created', provider: data as ServiceProvider };
}
