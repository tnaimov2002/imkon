# Remediation Log — international

Feature: International cooperation
Route: /dashboard/international
Namespace: `international`
Status: COMPLETE (additive-only; own files type-check clean + lint clean)

## Summary

The international feature was a static, non-functional mockup. Its most serious
issue was a **P0 trust/compliance violation**: the Travel Assistance form showed
a fake lock/consent guarantee while a no-op submit DISCARDED disability-related
PII (medical info, special needs, travel dates, destination) and then displayed
a fabricated success screen. This is now fixed end-to-end.

## What changed (P-level → fix)

- **P0 fraudulent consent + discarded disability PII** (TravelAssistance) →
  the form now submits a REAL request via the deployed RPC
  `submit_assistance_request(p_type, p_description, p_location)` with
  `p_type = 'international_travel'`. Success is shown ONLY on a confirmed insert
  (real `request_id` surfaced). The false consent copy
  ("...only sent to the partner platform with your consent...") is REMOVED and
  replaced with an ACCURATE statement of the real handling: the request is saved
  to the user's account and protected by row-level security
  (`social_support.assistance_requests`: `assistance_own` = requester full
  access; `assistance_volunteer_read` = matched volunteer read), deletable any
  time. (Verified RLS against the live DB.)
- **P1 no-op submit** → real RPC call with loading state (disabled + spinner),
  error toast on failure, zod validation, auth gating + honest "sign in" notice.
- **P1 mock stats counters** (12/8/5/3) → removed; not presented as live data.
- **P1 mock partner map / P1 mock partner directory / P2 mock joint projects** →
  no partners table exists, so all partner content is now clearly labelled
  "Illustrative examples — ... not live partnership data" (`.intl-illustrative`);
  fabricated user counts ("15,000+", "500,000+") and "since" years removed. A
  partners-table DDL + honest-seeding note is drafted in db-requests for when
  real partnerships exist.
- **P2 non-keyboard clickable cards** → country cards are now real `<button>`
  elements (`.intl-card-button`) with `aria-label` and visible focus ring.
- **P2 unlabeled form controls** → every control has `htmlFor`/`id` pairing and
  a `name`; date inputs have sr-only labels.
- **P2 ungrouped checkbox set** → wrapped in `<fieldset>` + `<legend>`; each
  checkbox has `name`/`value` and controlled `checked` state.
- **P2 no aria-live feedback** → success screen is `role="status"
  aria-live="polite"`; errors via toast; submit disabled during request.
- **P2 duplicate role="banner"** → removed from the in-page hero div.
- **P2 animations ignore reduced-motion** → `@media (prefers-reduced-motion:
  reduce)` guards added in `international.css` (cards, buttons, spinner).
- **P3 no i18n / no locale files** → all 4 components fully `t()`-driven in the
  `international` namespace; 4 locale files filled (uz, uz-cyrl, ru, en).
- **P3 inline-style sprawl** → reduced; shared patterns moved to `.intl-*`
  classes (illustrative note, card button, sr-only, spinner, focus rings).

## Files

New:
- `apps/web/src/features/international/internationalApi.ts`

Rewritten:
- `apps/web/src/features/international/TravelAssistance.tsx`  (P0 fix)
- `apps/web/src/features/international/InternationalLanding.tsx`
- `apps/web/src/features/international/PartnerDirectory.tsx`
- `apps/web/src/features/international/international.css`

Unchanged (already a thin orchestrator):
- `apps/web/src/features/international/InternationalPage.tsx`

i18n (filled from `{}`):
- `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/international.json`

## Tables / RPCs used
- write: RPC `submit_assistance_request` → `social_support.assistance_requests`
  (SECURITY DEFINER; resolves identity via auth.uid(); RAISEs if unauthenticated)
- read: none (no partners table — content honestly labelled illustrative)

## Honest states preserved
- No fake success: success screen only renders after a confirmed RPC result.
- No fabricated metrics or partner counts.
- Accurate RLS/data-handling copy instead of a fake consent guarantee.

## Verification
- `tsc --noEmit`: own files (features/international/**) clean.
- `eslint src/features/international/`: clean (0 errors).
- All 4 international locale JSON files parse.

## Shared/foreign
- No shared-folder edits required. Namespace `international` was already
  registered in `packages/i18n/src/extraNamespaces.ts`; only the locale JSON
  bodies were filled (pre-existed as `{}`).
- Partners-table DDL drafted (not executed) in `db-requests-artisanal.sql`
  (shared db-requests for this batch).
