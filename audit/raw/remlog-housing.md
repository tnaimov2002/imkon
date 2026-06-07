# Remediation Log — Housing (`housing`)

Route: `/dashboard/housing` · Feature folder: `apps/web/src/features/housing`
Namespace: `housing` (expanded from 2 keys → 80 keys × 4 locales)
DB schema: `housing.*` reached via existing `public.hou_*` PostgREST bridge views.

## Summary

The Housing surface (audit findings in `audit/raw/housing.json`) was a fully
mocked, presentation-only module: all three screens (landing, property
listings, adaptation services) rendered hardcoded inline arrays and static
counters with zero Supabase integration, and every primary action (Contact,
Favorite, Order) was a dead control with no handler, mutation, or feedback.

It is now wired to the live seeded data:

- **Listings + adaptation services are real** — read from the seeded
  `hou_properties` (5 accessible listings) and `hou_adaptation_services`
  (4 services: ramp / bathroom / stair_lift / smart_home) bridge views via
  `supabaseAny`, with honest skeleton / error+retry / empty states.
- **Contact → `hou_inquiries` insert** — the `InquiryDialog` submits a real
  zod-validated, RLS-enforced row with `status: 'pending'`. It never claims a
  reply was sent; it shows an honest "the owner/provider will respond" note and
  surfaces a `tel:` fallback when a contact phone exists.
- **Favorite heart → `hou_favorites` optimistic toggle + rollback** — the
  `useFavorites` hook applies the toggle optimistically, rolls back on failure,
  and toasts. The button carries `aria-pressed` and a localized `aria-label`
  that names the listing.
- **Order adaptation → `hou_inquiries` with `service_id`** — the same dialog,
  pre-filled with the service name, inserts a service-scoped inquiry.
- **Stable keys** — every list uses the row `id` (gradients still index by
  position purely for visual variety, not as React keys).

The `housing.json` findings file is left intact as the original audit baseline;
this log records the remediation against those findings.

**Additive only.** No files outside the feature folder were modified except the
four `housing.json` locale files (this feature's own namespace). No DB
migration was executed — the four `hou_*` bridge views and grants already exist
and are seeded in the live DB. A documentation-only draft of those views is
recorded at `audit/raw/db-requests-housing.sql` (NOT executed).

## State at remediation time

The feature folder already contained the wired implementation from prior
sessions (data layer, hooks, dialog, three screens, helpers). This session's
remaining work — tracked as task #90 (i18n 4 locales + css a11y + verify +
remlog) — was completed here. The components were verified to already satisfy
the data/honesty/a11y mission requirements; the gaps that remained were the
i18n locale files, the CSS a11y polish, and verification + logging.

## Files in the feature folder (all owned by this feature)

- `housingApi.ts` — data layer over `hou_*` bridge views. Result-envelope reads
  for properties (filtered `available = true`) and adaptation services;
  zod-validated `addFavorite` / `removeFavorite` / `createInquiry` and
  user-scoped `fetchMyFavorites` / `fetchMyInquiries`. Inquiries always insert
  `status: 'pending'`. All writes go through `supabaseAny` and rely on RLS
  (`auth.uid() = user_id`).
- `localized.ts` — resolves localized JSONB fields {uz, ru, en} for the active
  language; `uz` and `uz-cyrl` both map to the Latin `uz` column (per canon),
  with uz → ru → en fallback.
- `format.ts` — pure display helpers: `formatUzs` (thousands grouping
  normalized to a plain ASCII space — see "Lint fix" below), `ratingValue`
  (null/zero-safe), `accessibilityChips` (only renders a chip when the
  underlying boolean flag is true — no fabricated features), `propertyEmoji`,
  `serviceEmoji`.
- `useHousingData.ts` — read hooks (loading/error/empty/refetch) +
  `useFavorites` (user-scoped Set, optimistic toggle + rollback + toasts) +
  `useInquiry` (submit with friendly localized error mapping for zod codes).
- `InquiryDialog.tsx` — shared contact/order modal. Honest expectation note,
  length-bounded textarea, sign-in gate, `tel:` fallback. Used by both
  property contact and service order flows.
- `HousingLanding.tsx`, `PropertyListings.tsx`, `HomeAdaptation.tsx` — the
  three screens, rendering real data with honest async states.
- `HousingPage.tsx` — screen router (landing / listings / adaptation).
- `housing.css` — feature stylesheet (a11y additions this session below).

## Changes made this session

### 1. i18n — `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/housing.json`

The four locale files previously held only 2 placeholder keys
(`{listings, adaptation}`) that were never consumed (`grep` confirms no
`t('listings')` / `t('adaptation')` call anywhere). The components referenced
~80 keys via inline `t(key, fallback)` defaults, so the UI rendered, but per
IMKON canon every key must exist in all four locales with real translations.

Replaced all four files with the full nested key set (80 keys each) under:
`hero`, `nav`, `landing`, `highlights`, `listings`, `filters`, `features`,
`adaptation` (incl. `adaptation.subsidy.*`), `inquiry`, `actions`, `toasts`,
`errors`. Translations are real (not machine-leftover): `uz` is the source of
truth, `uz-cyrl` is its Cyrillic transliteration, `ru` and `en` are proper
translations. Key parity verified: all four locales = identical 80-key tree.

The real Uzbekistan policy copy (`adaptation.subsidy.body` — up to 50% state
coverage via MTSS, with VTEK conclusion + housing documents) is preserved
across all four locales; no metrics or programs were fabricated.

### 2. CSS a11y — `apps/web/src/features/housing/housing.css`

- Added `:focus-visible` outlines for every interactive control that lacked one:
  `.hs-btn`, `.hs-fav-btn` (red ring to match the heart), `.hs-back`,
  `.hs-section-link`, `.hs-filter-chip`, `.hs-phone-link`. (`.hs-card` already
  had one.)
- Added `.hs-btn:disabled` styling (dim + `not-allowed`, no transform).
- Added a `@media (prefers-reduced-motion: reduce)` block that cancels the
  hover lift / transitions on cards, listings, buttons, and filter chips.
- Added the previously-missing class definitions that the JSX already
  referenced: `.hs-card--static` (cancels the clickable-looking hover lift on
  the non-interactive adaptation-service cards — focusable-card cleanup),
  `.hs-note`, `.hs-phone-link`, `.hs-signin-hint`, `.hs-subsidy*`,
  `.hs-feat-chip`.

### 3. Lint fix — `apps/web/src/features/housing/format.ts`

`formatUzs` previously did `.replace(/ /g, ' ')` where the replacement string
was a literal irregular-whitespace character (narrow no-break space). ESLint
flagged it (`no-irregular-whitespace`, the only lint error in the folder).
Replaced with `.replace(/\s/g, ' ')`, which normalizes whatever grouping
separator ICU emits (`ru-RU` uses U+00A0/U+202F) to a plain ASCII space —
removing the irregular-whitespace literal from source and making the output
deterministic.

## a11y notes (mission checklist)

- **Focusable-card cleanup**: the listing `<article>`s are NOT interactive (no
  `onClick`/`tabIndex` on the article; only the inner Contact/Favorite buttons
  are focusable), so they correctly do not appear in the tab order. The
  adaptation `<article>`s use the new `.hs-card--static` so they no longer read
  as clickable.
- **`:focus-visible`**: now present on all interactive controls (see CSS §2).
- **`role="banner"` removal**: no `role="banner"` exists in any current housing
  file (`grep` confirms 0 matches) — the duplicate-landmark finding is resolved.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` added.
- **Favorite button**: `aria-pressed` reflects state and `aria-label` names the
  listing in the active language (save / remove variants).
- **Honest states**: skeleton (`aria-busy`), error (`role="alert"` + retry),
  and empty (`role="status"`) on every screen.

## Verification

- **Type-check** (own files): `npx tsc --noEmit -p apps/web/tsconfig.json`,
  filtered to `features/housing` → **no housing errors** (`NO_HOUSING_TS_ERRORS`).
  Foreign/other-feature errors, if any, are out of this feature's scope.
- **Lint** (own files): `npx eslint "src/features/housing/**/*.{ts,tsx}"` →
  **0 problems** (the pre-existing irregular-whitespace error in `format.ts` is
  now fixed; no new errors introduced).
- **i18n parity**: scripted key-tree diff across the four `housing.json` files →
  **identical 80-key trees, all valid JSON** (`ALL_FOUR_LOCALES_KEY_PARITY_OK`).

## Not done / handed off

- The `hou_*` bridge views are not defined by any migration in the repo (they
  exist only in the live seeded DB). `audit/raw/db-requests-housing.sql` records
  their shape + grants as a non-executed draft so a fresh environment can
  recreate them. No execution performed (HARD RULE 7/8).
- No shared (cross-folder) requests were needed; everything stayed within the
  feature folder + the `housing` i18n namespace, so no
  `shared-requests-housing.md` was created.
