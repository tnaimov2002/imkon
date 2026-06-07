# Remediation log — services-marketplace

Route: `/dashboard/services-marketplace` · Namespace: `services-marketplace`

## Modeling decision (live DB)

IMKON has no dedicated services tables. Services are modeled as seller offerings
on the shared `marketplace` schema, reached through the public `mk_*` bridge
views (same views the products marketplace uses):

- **Providers** → `public.mk_sellers` (business_type company/cooperative/…); SELECT is public, RLS-scoped writes.
- **Service offerings** → `public.mk_products` (a provider's product rows = bookable service packages).
- **Orders** → `public.mk_orders` (RLS: `auth.uid() = user_id`, INSERT + own-row SELECT policies present).
- **Reviews / categories** → `public.mk_reviews` / `public.mk_categories`.

Multilingual columns (`mk_products.name/description`, `mk_sellers.description`,
`mk_categories.name`) are jsonb `{uz,ru,en}` maps; resolved with `pickLocale()`.

New files in-folder: `servicesMarketplaceApi.ts` (service layer, zod), `format.ts`
(UZS/rating/status formatting). i18n: 4 locale files populated (147 keys each,
parity verified). CSS: ~80 classes added to in-folder `marketplace.css`,
inline styles removed from interactive elements.

---

## Findings addressed

### ServicesMarketplacePage.tsx:11 — P1 missing-backend (no data layer / dead nav)
- **Before:** Pure local `useState` screen switch; `onOpenService` ignored which card was clicked (`() => setScreen('detail')`); no id, no category propagation.
- **After:** Router now carries `selectedListingId` and `browseCategoryId` in state. `openService(id)` and `openBrowse(categoryId)` propagate real selections into ServiceDetail and MarketplaceBrowse. All children wired to the real service layer.

### MarketplaceLanding.tsx:14 — P1 mock-data (fake stat counters)
- **Before:** Hardcoded `200+ / 80+ / 8% / 4.8` inline array.
- **After:** Real aggregates — service count summed from `mk_categories.product_count`, provider count from `mk_sellers`, average rating computed from rated providers. Skeletons while loading; honest `—` when no rated providers.

### MarketplaceLanding.tsx:21 — P2 mock-data (hardcoded categories, dead category click)
- **Before:** 8 hardcoded categories; clickable `<div>` calling `onGoBrowse` with no category.
- **After:** Categories loaded from `mk_categories` (localized names + emoji + count). Category cards are real `<button>`s that call `onGoBrowse(category.id)`, propagating the filter into Browse which re-queries by `category_id`.

### MarketplaceLanding.tsx:30 — P1 mock-data (fake "top services")
- **Before:** Inline array of fake providers/prices/ratings.
- **After:** `fetchListings({ limit: 6 })` from `mk_products`, joined to providers for the business name; real price/rating/review counts; loading/empty/error states + "browse all" CTA.

### MarketplaceLanding.tsx:37 — P1 fake-control (every card opens same static detail)
- **Before:** `onClick={onOpenService}` (no id) → identical static detail.
- **After:** `onClick={() => onOpenService(s.id)}` opens the real, distinct listing.

### MarketplaceBrowse.tsx:4 — P1 mock-data (15-item fake SERVICES array)
- **Before:** Client-only filtering over a hardcoded array.
- **After:** `fetchListings({ categoryId })` from Supabase (server-side category filter, limit 60); client search refines by localized title. Loading/empty/error UI.

### MarketplaceBrowse.tsx:38 — P1 fake-control (cards don't pass id)
- **Before:** `onClick={onOpenService}` (no id).
- **After:** `onClick={() => onOpenService(s.id)}`.

### MarketplaceBrowse.tsx:30 — P2 a11y (unlabeled search, no live count)
- **Before:** Placeholder-only input; decorative icon unlabeled; result count not announced.
- **After:** `aria-label` (via t()) on the input; `aria-hidden` on the Search icon; result count wrapped in `role="status" aria-live="polite"`. Category chips are `aria-pressed` toggle buttons in a labeled `role="group"`.

### ServiceDetail.tsx:4 — P1 mock-data (hardcoded single service)
- **Before:** Fully hardcoded "Professional logo dizayn" across all tabs.
- **After:** Accepts `listingId`; loads real `mk_products` row + `mk_sellers` provider + `mk_reviews`. Localized title/description, real rating/warranty/stock, real reviews list. Per-state loading/empty/error/not-found handling.

### ServiceDetail.tsx:16 — P0 fake-control (Place order button does nothing)
- **Before:** `<button>` with no `onClick`.
- **After:** Real order flow — auth-gated (toast if signed out) → confirmation `Dialog` → zod-validated `placeOrder()` inserts into `mk_orders` (status `pending`, `payment_method = pending_provider_contact`, item snapshot in `items` jsonb) → loading state, success toast, redirect to Orders. Honest "payment later / provider will contact you" notice in the dialog; never a fabricated paid state.

### ServiceDetail.tsx:38 — P1 fake-control (tier Select buttons do nothing)
- **Before:** Each tier `<button>` had no handler.
- **After:** Tier prices are derived from the real base `price_uzs` (×1, ×1.8, ×3); each "Select" starts the same real order flow carrying the tier label/price into the order item; disabled with reason when the listing is out of stock.

### ServiceDetail.tsx:18 — P2 a11y (no ARIA tabs, color-only active state)
- **Before:** Plain buttons; active tab signaled by color only; no keyboard nav.
- **After:** Uses the shared `Tabs` component — real `role="tablist"/tab/tabpanel`, `aria-selected`, `aria-controls`, roving tabindex + arrow/Home/End keys, and a non-color indicator (bold weight + underline tied to `aria-selected`).

### BecomeProvider.tsx:34 — P0 security (raw bank card + tax PII collected client-side)
- **Before:** Step 4 collected "Bank karta raqami", "Bank nomi", "Soliq ma'lumotlari" in uncontrolled inputs with no validation/masking/consent/secure path.
- **After:** Raw card/tax inputs REMOVED entirely. Replaced with an honest read-only notice: payouts are handled via tokenized Click/Payme onboarding, "pending configuration." No financial PII is captured in the browser. (See shared-requests #3.)

### BecomeProvider.tsx:19 — P1 missing-backend (wizard persists nothing)
- **Before:** Uncontrolled inputs, no RHF/zod; "Next" only advanced local step; final button just navigated home.
- **After:** Controlled wizard with react-hook-form + zod (`providerOnboardingFormSchema`); per-step validation before advancing. On submit, `submitProviderOnboarding()` persists SAFE fields only (business_name, business_type, localized description jsonb, contact_phone, contact_email, location, specialties) into `mk_sellers`, gated by `useAuth`. Submit loading/success/error toasts. Because `marketplace.sellers` currently has no INSERT policy (RLS), an RLS denial is detected and surfaced as an honest "Under review" pending state rather than a fake success — see shared-requests #1.

### BecomeProvider.tsx:24 — P2 a11y (unassociated labels, color-only step indicator)
- **Before:** Labels were DOM siblings only; step state via color/weight; no aria-current/aria-live.
- **After:** All inputs use the UI-kit `Input`/`Select`/`Textarea` (htmlFor/id-associated labels, error `role="alert"`). Step indicator is an `<ol>` with `aria-current="step"` on the active step; an `aria-live="polite"` status announces "Step N of M"; focus moves to the new step heading on each transition.

### MyServices.tsx:3 — P1 missing-backend (static promo only)
- **Before:** Static promo card; no query, no states.
- **After:** Queries the caller's own `mk_sellers` row (`fetchMyProvider`) + their `mk_products` (`fetchListingsBySeller`), gated by `useAuth`. Renders real provider header + listing grid. Loading/error/sign-in states. The promo is now the TRUE empty state (user is not yet a provider) with a real CTA into onboarding; a separate genuine "no listings yet" empty state when the provider has zero offerings.

### MarketplaceOrders.tsx:8 — P1 missing-backend (unconditional empty state)
- **Before:** Always rendered "no orders yet"; never queried.
- **After:** Queries `mk_orders` (RLS-scoped to the user) via `fetchMyOrders`, gated by `useAuth`. Real order list (localized status pills, total UZS, date, pending-payment note). Loading/error/sign-in states; the empty card is reserved for the genuine empty result and links to Browse.

### MarketplaceLanding.tsx:6 — P3 i18n (all copy hardcoded Uzbek)
- **Before:** Zero `useTranslation`; single-language literals across the whole feature.
- **After:** Every user-facing string uses `t()` in the `services-marketplace` namespace. All 4 locale files (uz, uz-cyrl, ru, en) populated with real translations — 147 keys each, parity verified. (Namespace was already registered in `extraNamespaces.ts`.)

### MarketplaceLanding.tsx:8 — P3 other (inline styles, clickable divs)
- **Before:** Pervasive inline style objects; clickable `<div>`s.
- **After:** Repeated styles moved to `marketplace.css` classes (grids, cards, chips, tabs, steps, notices, empty/error/skeleton). All interactive elements are `<button>`s with visible focus rings, 44px targets, and `prefers-reduced-motion` handling.

---

## Verification

- `tsc --noEmit` — services-marketplace files clean (NO_ERRORS_IN_MY_FILES); no new i18n/locale errors introduced.
- `eslint src/features/services-marketplace/` — clean (no warnings/errors).
- i18n JSON parse OK for all 4 locales; key parity verified (147 keys, no missing/extra).
- No git operations performed. No edge functions deployed (none required).

## Honesty / security notes

- Orders persist with `status='pending'` and `payment_method='pending_provider_contact'` — no fabricated "paid" state; UI clearly communicates the provider-contact / pending-payment model.
- Provider onboarding stores only safe fields; raw financial PII is never collected client-side.
- Provider write is real but RLS-gated; denial → honest pending UI + shared-request filed (no silent failure, no fake success).
