# Remediation Log — marketplace feature

Route: `/dashboard/marketplace` (MarketplacePage → landing / catalog / detail /
sellers / requests / cart). Namespace: `marketplace` (already registered in
packages/i18n/src/index.ts; the four locale JSONs were extended additively from
3 keys to the full feature key set).

## Files owned & touched

- `apps/web/src/features/marketplace/MarketplacePage.tsx` (rewritten — router +
  MarketplaceProvider wrapper, adds `detail` and `cart` screens, localized voice
  command descriptions)
- `apps/web/src/features/marketplace/MarketplaceLanding.tsx` (rewritten — real
  categories/featured/stats)
- `apps/web/src/features/marketplace/ProductCatalog.tsx` (rewritten — real
  products, DB category filter, cart/wishlist wiring, navigation to detail)
- `apps/web/src/features/marketplace/SellerDirectory.tsx` (rewritten — real
  sellers)
- `apps/web/src/features/marketplace/CustomRequests.tsx` (rewritten — RHF+zod
  form, real insert, file attach, my-requests list)
- `apps/web/src/features/marketplace/marketplace.css` (extended — focus-visible
  on all interactive elements, reduced-motion guard, removed `transition: all`,
  new component styles)
- `apps/web/src/features/marketplace/marketplaceApi.ts` (NEW — service layer)
- `apps/web/src/features/marketplace/useMarketplace.ts` (NEW — cart/wishlist
  context with optimistic updates + rollback)
- `apps/web/src/features/marketplace/format.ts` (NEW — locale/price/date + glyph
  helpers)
- `apps/web/src/features/marketplace/MarketState.tsx` (NEW — skeleton/error/empty
  primitives)
- `apps/web/src/features/marketplace/ProductDetail.tsx` (NEW — localized detail
  page + reviews + review submit)
- `apps/web/src/features/marketplace/CartBadge.tsx` (NEW — cart shortcut + live
  count)
- `apps/web/src/features/marketplace/CartCheckout.tsx` (NEW — cart view +
  honest checkout + order history)
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/marketplace.json` (extended
  additively — full key set, real translations; uz-cyrl is Cyrillic of uz)

## Live facts verified via Supabase MCP (project dlvcdapagepotuzwhzzr)

The `mk_*` objects are **public-schema VIEWS** (single-table `SELECT ... FROM
marketplace.x`), i.e. auto-updatable — INSERT/UPDATE/DELETE propagate to the base
`marketplace.*` tables and the base-table RLS applies. The audit's concern about a
"schema-ignore bug" is therefore moot: everything is reachable via
`supabaseAny.from('mk_*')` on the public schema. Verified:

- `mk_products` (14 rows): localized jsonb name/description, price_uzs/discounted,
  images[], specifications, in_stock, stock_count, rating (0 until reviews),
  review_count, featured. RLS: anyone can SELECT.
- `mk_categories` (8 rows): slug, localized name, emoji, sort_order, product_count.
- `mk_sellers` (4 rows): business_name, localized description, location,
  specialties[], delivery_available, warranty_default_months, rating (0), verified.
- `mk_reviews`: SELECT (anyone) + INSERT (auth.uid()=user_id).
- `mk_cart_items`: **composite PK (user_id, product_id), NO surrogate id** — full
  CRUD RLS scoped to auth.uid(). The generic useSupabaseMutation hook (which keys
  on `id`) cannot serve this, so the service layer keys on (user_id, product_id).
- `mk_wishlist_items`: composite PK, SELECT/INSERT/DELETE RLS.
- `mk_orders`: INSERT + own-row SELECT (auth.uid()=user_id).
- `mk_custom_requests`: INSERT + own-row SELECT.
- Storage bucket `campaign-documents` exists (private) — used for attachments
  under `${user.id}/marketplace/` with signed-URL access.

---

## ProductCatalog.tsx

### Finding (line 9, P1, mock-data) — hardcoded PRODUCTS array (16 fake records)
- BEFORE: entire catalog was an inline `PRODUCTS` array; zero Supabase, no
  loading/error/empty state.
- AFTER: `ProductCatalog` calls `marketplaceApi.listProducts()` +
  `listCategories()`. Real localized names/prices/stock/rating render with a
  skeleton grid, an error state with retry, and an empty/"no match" state with a
  clear-filters action. `aria-live="polite"` wraps the result region.

### Finding (line 78, P1, fake-control) — 'Savatga' (Add to cart) did nothing
- BEFORE: button had no onClick; mutated nothing.
- AFTER: wired to `useMarketplace().addToCart` → optimistic cart update +
  `mk_cart_items` insert/increment (composite-key aware), sonner success/error
  toast, rollback on failure. Button shows live "In cart (n)" with a Check icon;
  cart count surfaces in `CartBadge` (aria-live).

### Finding (line 79, P1, fake-control) — Wishlist (Heart) did nothing
- BEFORE: button had no onClick; mutated nothing.
- AFTER: wired to `useMarketplace().toggleWishlist` → optimistic toggle +
  `mk_wishlist_items` insert/delete, rollback on failure. Heart fills/outlines by
  state, `aria-pressed` reflects state, `aria-label` switches add/remove, toast +
  aria-live announce.

### Finding (line 59, P2, fake-control) — focusable card with no activation
- BEFORE: `role="article" tabIndex={0}` card that did nothing on activate.
- AFTER: the card's clickable area is a real `<button class="mk-product-clickable">`
  navigating to `ProductDetail`; the card wrapper is a semantic `<article>` (no
  bogus tabIndex). Action buttons are siblings, not nested in the navigation
  button.

### Finding (line 69, P3, a11y) — stock/rating color-only cues
- AFTER: stock always carries text ("Available"/"Out of stock") + glyph + AAA
  badge contrast (darkened token colors). Rating shown only when non-null
  (`hasRating`); otherwise an italic "No reviews" label — never color-only.

---

## CustomRequests.tsx

### Finding (line 75, P1, fake-control) — 'Buyurtma yuborish' had no form/mutation
- BEFORE: inputs were uncontrolled; submit button had no handler; nothing persisted.
- AFTER: real `<form>` with react-hook-form + zod (`title` min 3, optional
  category/description). Submits via `createCustomRequest` → `mk_custom_requests`
  insert (status 'pending', user_id from useAuth). Button disabled while
  submitting (Loader2), success/error sonner toast, validation error rendered with
  `role="alert"`.

### Finding (line 76, P1, fake-control) — 'Fayl biriktirish' had no file input
- BEFORE: button did nothing; no file input.
- AFTER: hidden file input + `uploadAttachment` to the private
  `campaign-documents` bucket under `${user.id}/marketplace/`. Feature-detect
  fallback: on upload failure the user gets an honest "upload unavailable" toast
  and can still submit the request text. 10 MB guard + path stored on the request.

### Finding (line 8, P1, mock-data) — hardcoded SAMPLE_REQUESTS (4 fake records)
- BEFORE: fabricated REQ-001..004 shown to every user.
- AFTER: `listCustomRequests(user.id)` lists the signed-in user's real requests
  with skeleton, error+retry, empty ("no requests yet"), and a
  sign-in-required state. Status badges localized; attachment name shown when
  present.

### Finding (line 39, P2, a11y) — labels not associated, no aria-required
- BEFORE: visible `<label>`s lacked htmlFor/id; required marked only by visual `*`;
  the select default option was selectable.
- AFTER: every field is RHF-registered with explicit `htmlFor`+`id`; required
  fields carry `aria-required="true"` and a `*`; the category placeholder is a
  real `<option value="">` (no fake id submitted).

---

## SellerDirectory.tsx

### Finding (line 8, P1, mock-data) — hardcoded SELLERS array (8 fake vendors)
- BEFORE: inline `SELLERS` array; no Supabase, no states.
- AFTER: `listSellers()` from `mk_sellers`; localized description, real
  specialties/location/delivery/warranty. Skeleton, error+retry, empty states.
  Rating shown only when non-null (`hasRating`), else "No reviews". Cards are
  semantic `<article>` (no bogus tabIndex).

---

## MarketplaceLanding.tsx

### Finding (line 12, P2, mock-data) — static CATEGORIES with fake counts
- AFTER: real `mk_categories` (localized names, emoji, DB product_count). Each
  card opens the catalog filtered to that category.

### Finding (line 25, P2, mock-data) — static FEATURED array
- AFTER: `listProducts({ featuredOnly: true })` (falls back to first products if
  none flagged). Cards navigate to detail; rating only when non-null.

### Finding (line 43, P2, mock-data) — hardcoded hero stats (300+/25/100%)
- AFTER: product count and seller count are derived from real
  `listProducts()`/`listSellers()` lengths; placeholders show "—" until loaded.
  The "100% verified" claim is kept as a static label (not presented as a live
  computed metric) — honest, non-fabricated.

### Finding (line 93, P2, fake-control) — focusable featured card with no activation
- AFTER: featured cards are real `<button>`s navigating to `ProductDetail`.

---

## marketplace.css

### Finding (line 362, P2, a11y) — missing :focus-visible; search outline:none
- BEFORE: only `.mk-product-card:focus-visible` existed; `.mk-btn`,
  `.mk-filter-chip`, `.mk-cat-card`, `.mk-back`, `.mk-section-link` had no focus
  styling; search input used `outline:none` with a faint border change.
- AFTER: all interactive elements get a `>=3px` high-contrast `:focus-visible`
  outline (var(--mk-700)/--mk-900). Search input restores a strong focus ring.
  New controls (cart badge, qty buttons, attachment remove, inputs) all have
  focus-visible. Touch targets >=44px (filter chip raised to 44px).

### Finding (line 99, P3, a11y) — `transition: all` + no reduced-motion guard
- BEFORE: `transition: all` on product/cat/seller/request cards and buttons; no
  prefers-reduced-motion block.
- AFTER: transitions narrowed to transform/opacity/box-shadow/border-color/
  background-color. Added a `@media (prefers-reduced-motion: reduce)` block that
  disables transforms, transitions, shimmer, and spinner animation.

---

## i18n (P3) — single-language → 4 locales

### Finding (CustomRequests line 1 + MarketplacePage line 16) — Uzbek-only literals
- BEFORE: every user-facing string was a hardcoded Uzbek-Latin literal; no
  `useTranslation`/`t()`; voice command descriptions were Uzbek-only.
- AFTER: all five components use `useTranslation('marketplace')`. The four locale
  JSONs (uz, uz-cyrl, ru, en) were extended from 3 keys to the full key set with
  real translations (uz-cyrl = Cyrillic of uz). Voice command descriptions are
  sourced from `t('voice.*')`; patterns remain multilingual so commands resolve
  in any UI language. Category/seller/product names come localized from the DB
  jsonb via `api.localize()` (active-language pick with sane fallback), never
  hardcoded.

---

## New capability beyond findings (mission scope)

- **Cart view + checkout** (`CartCheckout.tsx`): quantity +/- with optimistic
  update, remove with a confirmation `Dialog`, totals, free-delivery threshold,
  and checkout → `mk_orders` insert with status 'pending' + payment_method
  'pending'. An explicit "online payment is not yet available" note is shown;
  **payment success is never faked**. Order history lists real `mk_orders`.
- **Product detail** (`ProductDetail.tsx`): localized name/description, specs
  table, seller card, cart/wishlist actions, real reviews (shown only when
  present; "no reviews yet" otherwise) and a RHF+zod review submit →
  `mk_reviews` insert.

## Verification

- `tsc --noEmit`: **no errors in any marketplace file** (the only repo errors are
  in `features/voice-first/VoiceFirstProvider.tsx` and
  `features/business-portal/businessApi.ts`, both other agents' folders — pre-
  existing/concurrent, not introduced by this work; my consumption of
  `useVoiceCommands` is unchanged from the original).
- `eslint src/features/marketplace/`: clean (0 problems).
- All four `marketplace.json` locale files parse as valid JSON.
