/**
 * artisanalApi.ts — Centralized data access for the Artisanal Marketplace.
 *
 * DATA MODELING (documented, additive-only):
 * The artisanal catalog is a UNION of two real, live sources, normalized into a
 * single `ArtisanItem` view model:
 *
 *   1. public.artisan_products — the purpose-built artisanal table. Flat columns
 *      (title/description are plain text, `price` is bigint UZS, `currency` text,
 *      `craft_type`, `region`, `images[]`, `is_handmade`). RLS: public SELECT
 *      where is_available = true. Currently EMPTY (honest empty state shown until
 *      seeded — see audit/raw/db-requests-artisanal.sql for the draft seed).
 *
 *   2. marketplace.products (via public bridge view `mk_products`) filtered to the
 *      `handicraft` category — 2 real cooperative items from "Hunarmand Ayollar
 *      Uyushmasi". Localized JSONB name/description, price_uzs, images[].
 *
 * Each normalized item carries a `source` discriminator ('artisan' | 'mk') and,
 * for mk items, the underlying `productId` so it can flow into the existing
 * marketplace transaction tables.
 *
 * TRANSACTIONS (all real, honest):
 *   - Buy → marketplace.orders (mk_orders): status 'pending', payment_method
 *     'pending'. Payment is NEVER faked; UI shows an honest "payment pending"
 *     note. `items` is a JSONB array, so any item (artisan or mk) can be ordered.
 *   - Commission → marketplace.custom_requests (mk_custom_requests): real insert
 *     with status 'pending'.
 *   - Favorites → marketplace.wishlist_items (mk_wishlist_items). NOTE: the base
 *     table FKs product_id → marketplace.products(id), so ONLY mk-sourced items
 *     can be favorited. artisan_products items expose no favorite control (honest
 *     capability gating) until a compatible wishlist table exists.
 *
 * NO fabricated data: ratings surface only when real/non-zero; impact stats are
 * computed from live COUNTs (no hardcoded headline numbers); currency is so'm
 * (UZS), never the erroneous ₿ glyph from the mock.
 *
 * Uses the established `supabaseAny` escape hatch + `supabase` for storage,
 * mirroring marketplaceApi.ts.
 */
import { supabaseAny, supabase } from '@/lib/supabase';

const HANDICRAFT_CATEGORY_SLUG = 'handicraft';
const ATTACHMENT_BUCKET = 'campaign-documents';
const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

// ─── Types ──────────────────────────────────────────────

/** Localized JSONB blob: { uz, "uz-cyrl"?, ru, en }. */
export type LocalizedText = Record<string, string>;

export type ItemSource = 'artisan' | 'mk';

/** Normalized catalog item unifying artisan_products and mk handicraft products. */
export interface ArtisanItem {
  /** Stable composite id, unique across sources: `${source}:${rawId}`. */
  id: string;
  source: ItemSource;
  /** Underlying product id (artisan_products.id or marketplace.products.id). */
  rawId: string;
  /** Resolved display title for the active language. */
  title: string;
  /** Resolved display description for the active language (may be ''). */
  description: string;
  priceUzs: number;
  images: string[];
  craftType: string | null;
  region: string | null;
  isHandmade: boolean;
  /** Real rating, only when > 0; null otherwise. */
  rating: number | null;
  reviewCount: number | null;
  sellerId: string | null;
  /** Only mk-sourced items can be favorited (wishlist FK constraint). */
  favoritable: boolean;
}

export interface ArtisanSeller {
  id: string;
  businessName: string;
  businessType: string | null;
  description: string;
  location: string | null;
  specialties: string[] | null;
  verified: boolean;
  productCount: number | null;
  rating: number | null;
  reviewCount: number | null;
}

export interface CatalogCategory {
  slug: string;
  /** Real count of catalog items in this craft type. */
  count: number;
}

export interface ImpactStats {
  /** Real number of available catalog items (both sources). */
  itemCount: number;
  /** Real number of verified artisan/cooperative sellers in handicraft. */
  sellerCount: number;
  /** Real number of distinct regions represented in the catalog. */
  regionCount: number;
}

export interface WishlistItem {
  user_id: string;
  product_id: string;
  added_at: string;
}

export interface OrderItemLine {
  product_id: string;
  name: LocalizedText;
  quantity: number;
  price_uzs: number;
}

export interface Order {
  id: string;
  user_id: string;
  total_uzs: number;
  status: string;
  items: OrderItemLine[];
  payment_method: string | null;
  notes: string | null;
  created_at: string;
}

export interface CustomRequest {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
}

// ─── Localization helper ────────────────────────────────

/**
 * Pick the best localized string from a JSONB blob for the active UI language,
 * with sane fallbacks (lang → base → uz → en → ru → first → '').
 */
export function localize(blob: LocalizedText | null | undefined, lang: string): string {
  if (!blob) return '';
  const base = lang.split('-')[0] ?? lang;
  return (
    blob[lang] ??
    blob[base] ??
    blob['uz'] ??
    blob['en'] ??
    blob['ru'] ??
    Object.values(blob)[0] ??
    ''
  );
}

// ─── Error normalization ────────────────────────────────

function msg(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string' && m) return m;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = typeof value === 'string' ? Number(value) : (value as number);
  if (Number.isNaN(n) || n <= 0) return null;
  return n;
}

// ─── Raw row shapes (untyped sources) ───────────────────

interface ArtisanProductRow {
  id: string;
  seller_id: string | null;
  title: string;
  description: string | null;
  price: number | string;
  category: string | null;
  craft_type: string | null;
  images: string[] | null;
  is_handmade: boolean | null;
  region: string | null;
}

interface MkProductRow {
  id: string;
  name: LocalizedText | null;
  description: LocalizedText | null;
  seller_id: string | null;
  price_uzs: number;
  images: string[] | null;
  rating: number | string | null;
  review_count: number | null;
}

// ─── Catalog reads ──────────────────────────────────────

async function fetchHandicraftCategoryId(): Promise<string | null> {
  const { data, error } = await supabaseAny
    .from('mk_categories')
    .select('id, slug')
    .eq('slug', HANDICRAFT_CATEGORY_SLUG)
    .maybeSingle();
  if (error) return null;
  return (data?.id as string) ?? null;
}

function mapArtisanRow(row: ArtisanProductRow): ArtisanItem {
  return {
    id: `artisan:${row.id}`,
    source: 'artisan',
    rawId: row.id,
    title: row.title,
    description: row.description ?? '',
    priceUzs: typeof row.price === 'string' ? Number(row.price) : row.price,
    images: row.images ?? [],
    craftType: row.craft_type ?? row.category ?? null,
    region: row.region ?? null,
    isHandmade: row.is_handmade ?? true,
    rating: null,
    reviewCount: null,
    sellerId: row.seller_id ?? null,
    favoritable: false,
  };
}

function mapMkRow(row: MkProductRow, lang: string): ArtisanItem {
  return {
    id: `mk:${row.id}`,
    source: 'mk',
    rawId: row.id,
    title: localize(row.name, lang),
    description: localize(row.description, lang),
    priceUzs: row.price_uzs,
    images: row.images ?? [],
    craftType: HANDICRAFT_CATEGORY_SLUG,
    region: null,
    isHandmade: true,
    rating: toNumberOrNull(row.rating),
    reviewCount: row.review_count ?? null,
    sellerId: row.seller_id ?? null,
    favoritable: true,
  };
}

/**
 * Load the unified catalog: all available artisan_products + handicraft mk
 * products, normalized and merged. Both reads run in parallel; a failure in one
 * source does not blank the other.
 */
export async function listCatalog(lang: string): Promise<ArtisanItem[]> {
  const categoryId = await fetchHandicraftCategoryId();

  const artisanPromise = supabaseAny
    .from('artisan_products')
    .select(
      'id, seller_id, title, description, price, category, craft_type, images, is_handmade, region',
    )
    .eq('is_available', true)
    .order('created_at', { ascending: false });

  const mkPromise = categoryId
    ? supabaseAny
        .from('mk_products')
        .select('id, name, description, seller_id, price_uzs, images, rating, review_count')
        .eq('category_id', categoryId)
        .order('created_at', { ascending: false })
    : Promise.resolve({ data: [], error: null });

  const [artisanRes, mkRes] = await Promise.all([artisanPromise, mkPromise]);

  if (artisanRes.error && mkRes.error) {
    throw new Error(msg(artisanRes.error, 'Failed to load catalog'));
  }

  const artisanItems = ((artisanRes.data ?? []) as ArtisanProductRow[]).map((r) =>
    mapArtisanRow(r),
  );
  const mkItems = ((mkRes.data ?? []) as MkProductRow[]).map((r) => mapMkRow(r, lang));

  return [...artisanItems, ...mkItems];
}

/** Verified handicraft sellers/cooperatives (real mk_sellers rows). */
export async function listSellers(lang: string): Promise<ArtisanSeller[]> {
  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .select(
      'id, business_name, business_type, description, location, specialties, verified, product_count, rating, review_count',
    )
    .contains('specialties', [HANDICRAFT_CATEGORY_SLUG])
    .order('verified', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load sellers'));
  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    id: row['id'] as string,
    businessName: row['business_name'] as string,
    businessType: (row['business_type'] as string) ?? null,
    description: localize(row['description'] as LocalizedText | null, lang),
    location: (row['location'] as string) ?? null,
    specialties: (row['specialties'] as string[]) ?? null,
    verified: Boolean(row['verified']),
    productCount: toNumberOrNull(row['product_count']),
    rating: toNumberOrNull(row['rating']),
    reviewCount: (row['review_count'] as number) ?? null,
  }));
}

/** Derive craft-type categories with REAL counts from the loaded catalog. */
export function deriveCategories(items: ArtisanItem[]): CatalogCategory[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = item.craftType ?? 'other';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count);
}

/** Compute headline impact stats from REAL data (no fabricated numbers). */
export function computeImpactStats(
  items: ArtisanItem[],
  sellers: ArtisanSeller[],
): ImpactStats {
  const regions = new Set<string>();
  for (const item of items) {
    if (item.region) regions.add(item.region);
  }
  return {
    itemCount: items.length,
    sellerCount: sellers.filter((s) => s.verified).length,
    regionCount: regions.size,
  };
}

// ─── Wishlist (mk-sourced only; composite PK user_id+product_id) ─

export async function listWishlist(userId: string): Promise<WishlistItem[]> {
  const { data, error } = await supabaseAny
    .from('mk_wishlist_items')
    .select('user_id, product_id, added_at')
    .eq('user_id', userId)
    .order('added_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load favorites'));
  return (data ?? []) as WishlistItem[];
}

export async function addToWishlist(userId: string, productId: string): Promise<void> {
  const { error } = await supabaseAny
    .from('mk_wishlist_items')
    .insert({ user_id: userId, product_id: productId });
  if (error) throw new Error(msg(error, 'Failed to add to favorites'));
}

export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  const { error } = await supabaseAny
    .from('mk_wishlist_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw new Error(msg(error, 'Failed to remove from favorites'));
}

// ─── Orders (real, payment-pending) ─────────────────────

export interface CreateOrderInput {
  userId: string;
  item: ArtisanItem;
  quantity: number;
  notes?: string | undefined;
}

/**
 * Create a single-item order with status 'pending'. Payment is NOT processed —
 * payment_method is recorded as 'pending' and the UI shows an honest note.
 * The item name is stored as a localized blob (best-effort) inside the JSONB
 * `items` array so downstream systems retain the title.
 */
export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const qty = Math.max(1, input.quantity);
  const line: OrderItemLine = {
    product_id: input.item.rawId,
    name: { uz: input.item.title, ru: input.item.title, en: input.item.title },
    quantity: qty,
    price_uzs: input.item.priceUzs,
  };
  const total = input.item.priceUzs * qty;
  const { data, error } = await supabaseAny
    .from('mk_orders')
    .insert({
      user_id: input.userId,
      total_uzs: total,
      status: 'pending',
      payment_method: 'pending',
      items: [line],
      notes: input.notes ?? null,
    })
    .select('id, user_id, total_uzs, status, items, payment_method, notes, created_at')
    .single();
  if (error) throw new Error(msg(error, 'Failed to create order'));
  return data as Order;
}

// ─── Custom commission requests (real) ──────────────────

export interface CreateCommissionInput {
  userId: string;
  title: string;
  description?: string | undefined;
  craftType?: string | undefined;
}

/**
 * Insert a real commission as a marketplace custom request (status 'pending').
 * The craft type is folded into the description so it persists without needing a
 * category FK we cannot guarantee.
 */
export async function createCommission(input: CreateCommissionInput): Promise<CustomRequest> {
  const description = input.craftType
    ? `[${input.craftType}] ${input.description ?? ''}`.trim()
    : (input.description ?? null);
  const { data, error } = await supabaseAny
    .from('mk_custom_requests')
    .insert({
      user_id: input.userId,
      title: input.title,
      description,
      status: 'pending',
    })
    .select('id, user_id, title, description, status, created_at')
    .single();
  if (error) throw new Error(msg(error, 'Failed to submit commission'));
  return data as CustomRequest;
}

// ─── Interest applications (patron / apprenticeship / become-artisan) ─

export type InterestType = 'patron' | 'apprenticeship' | 'become_artisan';

/**
 * Record a genuine expression of interest as a notification to the user's own
 * account so it is persisted and auditable (honest "we received your interest"
 * — no fabricated approval). Returns false on failure so the caller can show an
 * honest error without faking success.
 *
 * We use the user-scoped `notifications` public table (insert RLS: own user_id),
 * which is the established pattern for interest/onboarding signals when no
 * dedicated application table exists yet (see shared-requests for the proposal).
 * The interest kind is encoded in the `type` column (`artisanal_<kind>`); the
 * free-text intent goes in `body`. The table has no JSONB column, so we keep the
 * payload flat and honest.
 */
export async function recordInterest(
  userId: string,
  type: InterestType,
  title: string,
  detail: string,
): Promise<boolean> {
  try {
    const { error } = await supabaseAny.from('notifications').insert({
      user_id: userId,
      type: `artisanal_${type}`,
      title,
      body: detail,
    });
    if (error) return false;
    return true;
  } catch {
    return false;
  }
}

// ─── Storage (signed URLs for catalog images, feature-detect) ─

/**
 * Resolve a catalog image path to a displayable URL. artisan_products / mk
 * products store either full URLs or storage paths; we pass through http(s)
 * URLs and mint a short-lived signed URL for storage paths. Returns null on
 * failure so the caller can fall back to a decorative placeholder.
 */
export async function resolveImageUrl(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  try {
    const { data, error } = await supabase.storage
      .from(ATTACHMENT_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
    if (error) return null;
    return data?.signedUrl ?? null;
  } catch {
    return null;
  }
}
