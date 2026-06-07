# Remediation Log — premium feature

Route: `/dashboard/premium` (PremiumPage → Landing / Plans / Billing screens).
Namespace: `premium` (extended namespace, already registered in
`packages/i18n/src/extraNamespaces.ts`; 4 locale files populated from `{}`).

Files owned & touched:
- `apps/web/src/features/premium/PremiumPage.tsx` (rewritten — shared loader + top-level error/retry)
- `apps/web/src/features/premium/PremiumLanding.tsx` (rewritten — i18n, banner fix, current-plan awareness)
- `apps/web/src/features/premium/PremiumPlans.tsx` (rewritten — real plans, trial INSERT, radiogroup toggle, payment-pending)
- `apps/web/src/features/premium/PremiumBilling.tsx` (rewritten — real sub/invoices/cancel/discount, payment-pending)
- `apps/web/src/features/premium/premiumApi.ts` (NEW — service layer, zod, localize, so'm formatting)
- `apps/web/src/features/premium/usePremiumData.ts` (NEW — shared parallel loader: plans + subscription + discounts)
- `apps/web/src/features/premium/premium.css` (extended — new classes + prefers-reduced-motion + sr-only)
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/premium.json` (populated — 97 keys, full parity)

Live facts verified via Supabase MCP (project `dlvcdapagepotuzwhzzr`):
- `billing_plans` (BASE, public read WHERE is_active): 3 active plans seeded —
  slugs `free` (0/0), `premium` (49000/490000), `premium-plus` (99000/990000).
  `name`/`description` jsonb {uz,ru,en}; `features` jsonb array of {uz,ru,en}.
  NOTE: seed has no `uz-cyrl` key → `localize()` falls back to `uz` for uz-cyrl users.
- `subscriptions` (BASE): RLS — own SELECT; own INSERT WITH CHECK status='trial';
  own UPDATE WITH CHECK status IN ('cancelled','trial'). Partial unique index
  `subscriptions_one_live_per_user` on user_id WHERE status IN ('trial','active','past_due').
- `invoices` (BASE): RLS own SELECT only (writes server-side).
- `payment_methods` (BASE): RLS full own CRUD (token_ref + card_last4 only — NOT used by this UI; no provider configured).
- `discount_applications` (BASE): RLS own SELECT + own INSERT WITH CHECK status='pending';
  UNIQUE(user_id, discount_type). `discount_type` constrained to pwd/low_income/student.

No payment-provider credentials (Click/Payme/etc.) exist in the platform, so paid
checkout & payment-method onboarding are surfaced as an honest "pending configuration"
state. No payment is ever faked. No edge function or shared schema change was needed
(all 5 tables + RLS already live), so there is no shared-requests-premium.md.

---

## PremiumPlans.tsx

### Finding (line 27, P1, fake-control) — "Start trial" / "Current plan" CTA do nothing
- BEFORE: every plan card's primary button had NO onClick — the single most
  important conversion action mutated nothing, navigated nowhere.
- AFTER: paid plans render a real **"Start free trial"** button → opens a
  confirmation `Dialog` → `startTrial()` performs a real INSERT into
  `subscriptions` (status='trial', billing_cycle, trial_ends_at = now+14d,
  current_period_start=now, current_period_end=trial_ends_at). Success toast +
  `refetch()` + navigate to Billing; the partial-unique-index duplicate is caught
  and surfaced as the honest "you already have an active plan" toast. The plan the
  user is currently on renders a disabled `aria-disabled` "Current plan" button.
  Free plan renders "Continue with Free" (returns to landing — Free has no row).

### Finding (line 13, P2, mock-data) — hardcoded tiers/prices/features
- BEFORE: 4 inline tiers with hardcoded prices (50,000 / 41,700 / 120,000 /
  200,000) and Uzbek-only feature arrays; displayed prices unrelated to anything charged.
- AFTER: `fetchPlans()` reads active rows from `billing_plans` ordered by
  `sort_order`; name/description/features localized via `localize()`; prices via
  `priceFor(plan, cycle)`; yearly saving computed honestly with `yearlySavingPercent()`.
  Skeleton cards while loading, honest empty state when no plans.

### Finding (line 10, P2, a11y) — color-only Monthly/Annual toggle
- BEFORE: two plain `<button>`s; active state conveyed only by background/text color,
  no programmatic state for AT.
- AFTER: real `role="radiogroup"` with `role="radio"` + `aria-checked`, roving
  tabindex, ArrowLeft/ArrowRight keyboard handling, and a non-color active
  indicator (Check icon) in addition to styling.

### Finding (related to billing P1) — paid upgrade honesty
- AFTER: a separate "Upgrade now" button is rendered `disabled` + `aria-disabled`
  with a `title` and a visible `role="note"` explaining online payment
  (Click/Payme) is not configured yet. Never fakes a charge.

## PremiumBilling.tsx

### Finding (line 15, P1, mock-data) — hardcoded "Free / no invoices"
- BEFORE: "Joriy reja: Bepul" and the empty payment-history block were static UI;
  every user saw an identical fake state.
- AFTER: current plan reads the real live `subscriptions` row via the shared loader
  (`fetchCurrentSubscription`, status IN trial/active/past_due). Honest "Free" shown
  ONLY when there is no row (absence = Free, not a fabricated record); for trials the
  real `trial_ends_at` date is shown. Invoice history reads `invoices` (own SELECT)
  with skeleton / error+retry / honest empty ("No payments yet") states.

### Finding (line 10, P1, fake-control) — "Upgrade" button no handler
- BEFORE: "Yangilash" had no onClick.
- AFTER: when on Free, the button reads "View plans" and navigates to the Plans
  screen (real navigation). When subscribed, a real **"Cancel subscription"** flow
  replaces it (see below). No dead control remains.

### Finding (NEW capability, P1) — real cancel flow
- AFTER: "Cancel subscription" opens a confirmation `Dialog` →
  `cancelSubscription()` performs a real UPDATE (status='cancelled',
  cancelled_at=now) permitted by the own-cancel RLS policy. Success toast + refetch.

### Finding (line 21, P1, fake-control) — six payment buttons no handler
- BEFORE: Click/Payme/Uzcard/Humo/Stripe/PayPal rendered as `<button>` with
  cursor:pointer but no onClick — looked actionable, did nothing.
- AFTER: rendered as non-interactive informational `role="group"` chips, each
  labelled "<Provider> — payment provider pending configuration" with a visible
  "Not configured" status and a `role="note"` explaining no provider is wired.
  No misleading interactive affordance.

### Finding (line 28, P1, fake-control) — PWD/low-income "Apply" no handler
- BEFORE: equity-critical "Ariza berish" button submitted nothing.
- AFTER: opens a real application `Dialog` (type select for pwd/low_income/student
  + optional evidence note) → `applyForDiscount()` INSERTs into
  `discount_applications` (status='pending') under the own-pending-insert RLS policy.
  Existing applications are listed with their REAL status badge (pending/approved/
  rejected); the UNIQUE(user_id, discount_type) duplicate is caught and surfaced as
  "you have already applied"; already-applied types are disabled in the select.
  A `role="note"` states decisions are made manually (no fabricated approval).

### Finding (line 21, P2, a11y) — emoji-only provider labels
- BEFORE: providers labelled only by a colored emoji + name (color-carrying meaning).
- AFTER: explicit text labels; no decorative emoji carries meaning. Status badges
  throughout use icon + text (never color alone).

## PremiumLanding.tsx

### Finding (line 4, P2, a11y) — duplicate role="banner"
- BEFORE: hero `<div role="banner">` created a second top-level banner landmark
  (app shell already provides one).
- AFTER: hero is a `<section aria-labelledby="prem-hero-heading">` with the h1 as
  its heading; no nested/duplicate banner landmark.

### Finding (line 46, P2, fake-control) — "Start 14-day trial" only flips local state
- BEFORE: CTA only switched the local screen to Plans; advertised trial led to dead buttons.
- AFTER: still navigates to Plans, but Plans now offers a REAL trial-start mutation,
  so the advertised path actually creates a trial. Landing also shows the user's real
  current plan ("Your current plan: …") via the shared loader when subscribed.

### Finding (line 2, P3, i18n) — hardcoded Uzbek-only text
- BEFORE: entire feature single-language, no useTranslation.
- AFTER: every user-facing string uses `useTranslation('premium')`; full catalogs
  for uz / uz-cyrl / ru / en (97 keys, verified parity). Prices formatted locale-aware
  via `Intl.NumberFormat` (`formatSom`) with a localized "so'm/сўм/сум/сум" suffix;
  dates via `toLocaleDateString` with the BCP-47 tag from `localeFor`.

## premium.css

### Finding (line 1, P3, a11y) — no prefers-reduced-motion
- BEFORE: `.prem-btn` used `transition: all`; hero had a decorative gradient overlay;
  no reduced-motion handling.
- AFTER: added `@media (prefers-reduced-motion: reduce)` disabling transitions,
  skeleton shimmer animation, and the hero decorative overlay. Button transitions
  narrowed to specific properties (background-color/box-shadow/opacity), not `all`.
  Touch targets remain ≥44px; focus-visible outlines added on all interactive
  elements; `.sr-only` utility added for offscreen labels.

---

## Verification
- `npx tsc --noEmit` (apps/web): zero errors in `features/premium/*` (own files clean).
- `npx tsc --noEmit` (packages/i18n): zero premium-related errors.
- `npx eslint src/features/premium/`: exit 0, no errors/warnings.
- All 4 `premium.json` parse; deep key parity verified (97 keys identical across locales).
- Pre-existing type errors outside `features/premium` are not introduced by this work.

## Honesty / safety notes
- No payment is ever faked; no provider credentials exist → explicit pending state.
- Trial INSERT, cancel UPDATE, and discount INSERT all rely on live RLS policies
  (own-row, status-constrained) as the authoritative guard; client also scopes by
  user_id as defense-in-depth. zod validates UUIDs / enums / note length at the boundary.
- Free is represented by the ABSENCE of a subscription row — never a fabricated record.
- Discount decisions are server/reviewer-side only; UI shows real pending/approved/rejected.
