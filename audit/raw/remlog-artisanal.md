# Remediation Log — artisanal

Feature: Artisanal Handicraft Marketplace
Route: /dashboard/artisanal
Namespace: `artisanal`
Status: COMPLETE (additive-only; own files type-check clean + lint clean)

## Summary

`ArtisanalMarketplacePage.tsx` was a single-file, fully-mocked marketplace with
every dataset hardcoded and every actionable control dead. It is now backed by
real Supabase data and every control performs a real, honest mutation.

## Data modeling decision (documented)

The catalog is a UNION of two real, live sources, normalized into a single
`ArtisanItem` view model in `artisanalApi.ts`:

1. `public.artisan_products` — purpose-built artisanal table. Flat text
   title/description, `price` bigint UZS, `craft_type`, `region`, `images[]`,
   public SELECT RLS (`is_available = true`). Currently EMPTY → honest empty
   state until seeded (see `db-requests-artisanal.sql`).
2. `marketplace.products` via public bridge view `mk_products`, filtered to the
   `handicraft` category (2 real cooperative items, localized JSONB). Cooperative
   seller: "Hunarmand Ayollar Uyushmasi" (verified, mk_sellers).

Each item carries a `source` discriminator (`artisan` | `mk`) and the underlying
`rawId` so it flows into the existing marketplace transaction tables.

## What changed (P-level → fix)

- **P1 mock CRAFT_CATEGORIES** → removed. Categories + per-category counts are
  now DERIVED from the live catalog (`deriveCategories`) — real counts only.
- **P1 mock FEATURED_ARTISANS** → removed. Sellers come from `mk_sellers`
  (handicraft specialty), real verified flag, no fabricated ratings/sales.
- **P1 mock FEATURED_ITEMS** → removed. Catalog from `listCatalog()` (real union).
- **P2 mock TRADITIONS** → removed (was fabricated heritage stats).
- **P2 ImpactStats fabricated counters + ₿ glyph** → replaced with REAL counts
  (verified sellers / available works / distinct regions); currency is so'm.
- **P1 dead Buy button** → opens `BuyDialog`, creates a real `mk_orders` row
  (status 'pending', payment_method 'pending'); honest "payment pending" note;
  no faked payment; surfaces real order id; auth-gated; loading/error toasts.
- **P1 dead commission flow** → `CommissionFlow`: real multi-step stepper whose
  state advances as the user fills it; submit inserts a real `mk_custom_requests`
  row (status 'pending'); zod-validated; honest "pending artisan review" result.
- **P1 dead patron / apprenticeship / become-artisan CTAs** → `InterestButton`
  records a genuine interest as a persisted `notifications` row (insert RLS: own
  user_id); honest "interest received, we'll follow up" copy (no fake approval).
- **P2 cosmetic favorite toggle** → persists to `mk_wishlist_items` with
  optimistic update + rollback (`useArtisanalFavorites`). NOTE: wishlist FK
  references `marketplace.products`, so ONLY mk-sourced items expose a favorite
  control (honest capability gating); artisan_products items have no favorite
  button rather than a broken one.
- **P2 no loading/error/empty states** → `ArtisanalStates.tsx` (skeleton grid +
  error w/ retry + empty + filtered-empty), all wired in the page.
- **P3 i18n: t() never called** → 100% of strings now via `t()` in the
  `artisanal` namespace; 4 locale files filled (uz, uz-cyrl, ru, en).
- **P2 unlabeled color-only favorite** → `aria-pressed` + `aria-label`, plus a
  non-color active cue (border/background ring in `artisanal.css`).
- **P2 a11y badge contrast** → `.art-chip` uses `--art-chip-text` (#5a2d05) for
  AAA-safe contrast on tinted chips.
- **P3 decorative emoji noise** → all decorative glyphs marked `aria-hidden`.
- **P3 ₿ currency error** → fixed everywhere to so'm/сўм/сум.

## Files

New:
- `apps/web/src/features/artisanal/artisanalApi.ts`
- `apps/web/src/features/artisanal/artisanalFormat.ts`
- `apps/web/src/features/artisanal/useArtisanal.ts`
- `apps/web/src/features/artisanal/ArtisanalStates.tsx`
- `apps/web/src/features/artisanal/BuyDialog.tsx`
- `apps/web/src/features/artisanal/CommissionFlow.tsx`
- `apps/web/src/features/artisanal/InterestButton.tsx`
- `apps/web/src/features/artisanal/artisanal.css`

Rewritten:
- `apps/web/src/features/artisanal/ArtisanalMarketplacePage.tsx`

i18n (filled from `{}`):
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/artisanal.json`

DB drafts (NOT executed):
- `audit/raw/db-requests-artisanal.sql` (~8 artisan_products seed + partners DDL)

## Tables / RPCs used
- read: `artisan_products`, `mk_products` (handicraft), `mk_categories`,
  `mk_sellers`, `mk_wishlist_items`
- write: `mk_orders` (insert), `mk_custom_requests` (insert),
  `mk_wishlist_items` (insert/delete), `notifications` (insert)
- storage: `campaign-documents` (signed image URLs, feature-detect)

## Honest states preserved
- Empty catalog (artisan_products empty) → honest empty state, no fake products.
- Payment never faked — orders are 'pending', payment arranged separately.
- Interest CTAs record interest only — no fabricated patron/apprenticeship status.

## Verification
- `tsc --noEmit`: own files (features/artisanal/**) clean.
- `eslint src/features/artisanal/`: clean (0 errors).
- All 4 artisanal locale JSON files parse.

## Shared/foreign
- No shared-folder edits required. i18n namespace `artisanal` was already
  registered in `packages/i18n/src/extraNamespaces.ts`; only the locale JSON
  bodies were filled (they pre-existed as `{}`).
