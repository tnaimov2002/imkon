/**
 * marketplaceApi.ts — Centralized data access for the Marketplace module.
 *
 * Reads/writes go through the sanctioned public bridge views over the
 * `marketplace.*` schema:
 *   - Catalog reads: `mk_products`, `mk_categories`, `mk_sellers`, `mk_reviews`
 *     (RLS: "Anyone can view ...").
 *   - User-scoped: `mk_cart_items`, `mk_wishlist_items` (composite PK
 *     user_id+product_id, full CRUD RLS), `mk_orders` / `mk_custom_requests`
 *     (insert + own-row select), `mk_reviews` (insert).
 *
 * These are simple single-table updatable views, so INSERT/UPDATE/DELETE
 * propagate to the base table and the base-table RLS (auth.uid() = user_id)
 * applies. We use the established `supabaseAny` escape hatch because the
 * `mk_*` views are not in the generated public-schema types.
 *
 * No fabricated data: ratings are surfaced only when non-null/non-zero;
 * payment is never faked — orders are created with status 'pending' and the UI
 * shows an honest "payment integration pending" note.
 */
import { supabaseAny, supabase } from '@/lib/supabase';

const ATTACHMENT_BUCKET = 'campaign-documents';
const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

// ─── Types ──────────────────────────────────────────────

/** Localized JSONB blob: { uz, "uz-cyrl"?, ru, en }. */
export type LocalizedText = Record<string, string>;

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  emoji: string | null;
  sort_order: number | null;
  product_count: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText | null;
  category_id: string | null;
  seller_id: string | null;
  price_uzs: number;
  price_discounted: number | null;
  images: string[];
  specifications: Record<string, unknown> | null;
  suitable_disabilities: string[] | null;
  medical_grade: boolean | null;
  requires_prescription: boolean | null;
  warranty_months: number | null;
  in_stock: boolean | null;
  stock_count: number | null;
  rating: number | null;
  review_count: number | null;
  featured: boolean | null;
}

export interface Seller {
  id: string;
  business_name: string;
  business_type: string | null;
  description: LocalizedText | null;
  logo_url: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  website_url: string | null;
  location: string | null;
  specialties: string[] | null;
  delivery_available: boolean | null;
  warranty_default_months: number | null;
  product_count: number | null;
  rating: number | null;
  review_count: number | null;
  verified: boolean | null;
}

export interface CartItem {
  user_id: string;
  product_id: string;
  quantity: number;
  added_at: string;
}

export interface WishlistItem {
  user_id: string;
  product_id: string;
  added_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string | null;
  body: string | null;
  pros: string[] | null;
  cons: string[] | null;
  verified_purchase: boolean | null;
  created_at: string;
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
  shipping_address: Record<string, unknown> | null;
  items: OrderItemLine[];
  payment_method: string | null;
  tracking_number: string | null;
  notes: string | null;
  created_at: string;
}

export interface CustomRequest {
  id: string;
  user_id: string;
  title: string;
  category_id: string | null;
  description: string | null;
  specifications: Record<string, unknown> | null;
  attachments: Array<{ path: string; name: string }> | null;
  budget_min: number | null;
  budget_max: number | null;
  status: string;
  assigned_seller_id: string | null;
  created_at: string;
}

// ─── Localization helper ────────────────────────────────

/**
 * Pick the best localized string from a JSONB blob for the active UI language,
 * with sane fallbacks. Never throws; returns '' for empty input.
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

// ─── Catalog reads ──────────────────────────────────────

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabaseAny
    .from('mk_categories')
    .select('id, slug, name, emoji, sort_order, product_count')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(msg(error, 'Failed to load categories'));
  return (data ?? []) as Category[];
}

export interface ProductQuery {
  categoryId?: string | undefined;
  search?: string | undefined;
  featuredOnly?: boolean | undefined;
  limit?: number | undefined;
}

export async function listProducts(q: ProductQuery = {}): Promise<Product[]> {
  let query = supabaseAny
    .from('mk_products')
    .select(
      'id, slug, name, description, category_id, seller_id, price_uzs, price_discounted, images, specifications, suitable_disabilities, medical_grade, requires_prescription, warranty_months, in_stock, stock_count, rating, review_count, featured',
    );

  if (q.categoryId) query = query.eq('category_id', q.categoryId);
  if (q.featuredOnly) query = query.eq('featured', true);
  query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });
  if (q.limit) query = query.limit(q.limit);

  const { data, error } = await query;
  if (error) throw new Error(msg(error, 'Failed to load products'));
  return (data ?? []) as Product[];
}

export async function getProduct(productId: string): Promise<Product | null> {
  const { data, error } = await supabaseAny
    .from('mk_products')
    .select(
      'id, slug, name, description, category_id, seller_id, price_uzs, price_discounted, images, specifications, suitable_disabilities, medical_grade, requires_prescription, warranty_months, in_stock, stock_count, rating, review_count, featured',
    )
    .eq('id', productId)
    .maybeSingle();
  if (error) throw new Error(msg(error, 'Failed to load product'));
  return (data as Product) ?? null;
}

export async function listSellers(): Promise<Seller[]> {
  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .select(
      'id, business_name, business_type, description, logo_url, contact_phone, contact_email, website_url, location, specialties, delivery_available, warranty_default_months, product_count, rating, review_count, verified',
    )
    .order('verified', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load sellers'));
  return (data ?? []) as Seller[];
}

export async function getSeller(sellerId: string): Promise<Seller | null> {
  const { data, error } = await supabaseAny
    .from('mk_sellers')
    .select(
      'id, business_name, business_type, description, logo_url, contact_phone, contact_email, website_url, location, specialties, delivery_available, warranty_default_months, product_count, rating, review_count, verified',
    )
    .eq('id', sellerId)
    .maybeSingle();
  if (error) throw new Error(msg(error, 'Failed to load seller'));
  return (data as Seller) ?? null;
}

export async function listReviews(productId: string): Promise<Review[]> {
  const { data, error } = await supabaseAny
    .from('mk_reviews')
    .select('id, product_id, user_id, rating, title, body, pros, cons, verified_purchase, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load reviews'));
  return (data ?? []) as Review[];
}

// ─── Cart (composite PK: user_id + product_id) ──────────

export async function listCart(userId: string): Promise<CartItem[]> {
  const { data, error } = await supabaseAny
    .from('mk_cart_items')
    .select('user_id, product_id, quantity, added_at')
    .eq('user_id', userId)
    .order('added_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load cart'));
  return (data ?? []) as CartItem[];
}

/**
 * Add a product to the cart or increment quantity if it already exists.
 * Reads the current row first (composite key has no surrogate id), then
 * updates or inserts accordingly.
 */
export async function addToCart(
  userId: string,
  productId: string,
  qtyDelta = 1,
): Promise<CartItem> {
  const { data: existing, error: readError } = await supabaseAny
    .from('mk_cart_items')
    .select('user_id, product_id, quantity, added_at')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle();
  if (readError) throw new Error(msg(readError, 'Failed to read cart'));

  if (existing) {
    const nextQty = Math.max(1, (existing.quantity ?? 0) + qtyDelta);
    return setCartQuantity(userId, productId, nextQty);
  }

  const { data, error } = await supabaseAny
    .from('mk_cart_items')
    .insert({ user_id: userId, product_id: productId, quantity: Math.max(1, qtyDelta) })
    .select('user_id, product_id, quantity, added_at')
    .single();
  if (error) throw new Error(msg(error, 'Failed to add to cart'));
  return data as CartItem;
}

export async function setCartQuantity(
  userId: string,
  productId: string,
  quantity: number,
): Promise<CartItem> {
  const { data, error } = await supabaseAny
    .from('mk_cart_items')
    .update({ quantity: Math.max(1, quantity) })
    .eq('user_id', userId)
    .eq('product_id', productId)
    .select('user_id, product_id, quantity, added_at')
    .single();
  if (error) throw new Error(msg(error, 'Failed to update cart'));
  return data as CartItem;
}

export async function removeFromCart(userId: string, productId: string): Promise<void> {
  const { error } = await supabaseAny
    .from('mk_cart_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw new Error(msg(error, 'Failed to remove from cart'));
}

export async function clearCart(userId: string): Promise<void> {
  const { error } = await supabaseAny.from('mk_cart_items').delete().eq('user_id', userId);
  if (error) throw new Error(msg(error, 'Failed to clear cart'));
}

// ─── Wishlist (composite PK: user_id + product_id) ──────

export async function listWishlist(userId: string): Promise<WishlistItem[]> {
  const { data, error } = await supabaseAny
    .from('mk_wishlist_items')
    .select('user_id, product_id, added_at')
    .eq('user_id', userId)
    .order('added_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load wishlist'));
  return (data ?? []) as WishlistItem[];
}

export async function addToWishlist(userId: string, productId: string): Promise<void> {
  const { error } = await supabaseAny
    .from('mk_wishlist_items')
    .insert({ user_id: userId, product_id: productId });
  if (error) throw new Error(msg(error, 'Failed to add to wishlist'));
}

export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  const { error } = await supabaseAny
    .from('mk_wishlist_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw new Error(msg(error, 'Failed to remove from wishlist'));
}

// ─── Orders ─────────────────────────────────────────────

export interface CreateOrderInput {
  userId: string;
  items: OrderItemLine[];
  totalUzs: number;
  shippingAddress?: Record<string, unknown> | undefined;
  notes?: string | undefined;
}

/**
 * Create an order with status 'pending'. Payment is NOT processed here — the UI
 * surfaces an honest "payment integration pending" note. payment_method is
 * recorded as 'pending' so downstream systems know it is unconfirmed.
 */
export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const { data, error } = await supabaseAny
    .from('mk_orders')
    .insert({
      user_id: input.userId,
      total_uzs: input.totalUzs,
      status: 'pending',
      payment_method: 'pending',
      items: input.items,
      shipping_address: input.shippingAddress ?? null,
      notes: input.notes ?? null,
    })
    .select(
      'id, user_id, total_uzs, status, shipping_address, items, payment_method, tracking_number, notes, created_at',
    )
    .single();
  if (error) throw new Error(msg(error, 'Failed to create order'));
  return data as Order;
}

export async function listOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabaseAny
    .from('mk_orders')
    .select(
      'id, user_id, total_uzs, status, shipping_address, items, payment_method, tracking_number, notes, created_at',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load orders'));
  return (data ?? []) as Order[];
}

// ─── Custom requests ────────────────────────────────────

export interface CreateCustomRequestInput {
  userId: string;
  title: string;
  categoryId?: string | undefined;
  description?: string | undefined;
  specifications?: Record<string, unknown> | undefined;
  attachments?: Array<{ path: string; name: string }> | undefined;
}

export async function createCustomRequest(
  input: CreateCustomRequestInput,
): Promise<CustomRequest> {
  const { data, error } = await supabaseAny
    .from('mk_custom_requests')
    .insert({
      user_id: input.userId,
      title: input.title,
      category_id: input.categoryId ?? null,
      description: input.description ?? null,
      specifications: input.specifications ?? null,
      attachments: input.attachments ?? null,
      status: 'pending',
    })
    .select(
      'id, user_id, title, category_id, description, specifications, attachments, budget_min, budget_max, status, assigned_seller_id, created_at',
    )
    .single();
  if (error) throw new Error(msg(error, 'Failed to create request'));
  return data as CustomRequest;
}

export async function listCustomRequests(userId: string): Promise<CustomRequest[]> {
  const { data, error } = await supabaseAny
    .from('mk_custom_requests')
    .select(
      'id, user_id, title, category_id, description, specifications, attachments, budget_min, budget_max, status, assigned_seller_id, created_at',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load requests'));
  return (data ?? []) as CustomRequest[];
}

// ─── Reviews ────────────────────────────────────────────

export interface CreateReviewInput {
  userId: string;
  productId: string;
  rating: number;
  title?: string | undefined;
  body?: string | undefined;
}

export async function createReview(input: CreateReviewInput): Promise<Review> {
  const { data, error } = await supabaseAny
    .from('mk_reviews')
    .insert({
      user_id: input.userId,
      product_id: input.productId,
      rating: input.rating,
      title: input.title ?? null,
      body: input.body ?? null,
    })
    .select('id, product_id, user_id, rating, title, body, pros, cons, verified_purchase, created_at')
    .single();
  if (error) throw new Error(msg(error, 'Failed to submit review'));
  return data as Review;
}

// ─── File attachments (signed-URL bucket, feature-detect) ─

export interface UploadResult {
  path: string;
  name: string;
}

/**
 * Upload a custom-request attachment to the private `campaign-documents`
 * bucket under `${userId}/marketplace/`. Returns null on failure so the caller
 * can show an honest "attachment upload unavailable" note and still submit the
 * request text. We store the storage path (not a URL); signed URLs are minted
 * on demand via signedAttachmentUrl().
 */
export async function uploadAttachment(
  userId: string,
  file: File,
): Promise<UploadResult | null> {
  try {
    const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(0, 120);
    const path = `${userId}/marketplace/${Date.now()}_${safeName}`;
    const fileOptions: { upsert: boolean; contentType?: string } = { upsert: false };
    if (file.type) fileOptions.contentType = file.type;
    const { error } = await supabase.storage.from(ATTACHMENT_BUCKET).upload(path, file, fileOptions);
    if (error) return null;
    return { path, name: file.name };
  } catch {
    return null;
  }
}

export async function signedAttachmentUrl(path: string): Promise<string | null> {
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
