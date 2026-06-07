# Remediation Log — Culture & Arts (`culture`)

Route: `/dashboard/culture` · Feature folder: `apps/web/src/features/culture`
Namespace: `culture` (expanded from 3 keys → 133 keys × 4 locales)
DB schema: `culture.*` reached via existing `public.cul_*` security_invoker bridge views.

## Summary

The entire Culture surface was hardcoded mock data (in-file `EVENTS`, `MUSEUMS`,
`FILMS`, `ARTWORKS`, `ARTISTS`, `WORKSHOPS` arrays) with dead action buttons
("Yozilish", "Virtual turni boshlash", event cards) that did nothing. Rewrote
all seven screens to read the real seeded catalogue from the `cul_*` public
bridge views (localized JSONB), wired the two real user-scoped write flows
(workshop enrollment + event registration) against `cul_workshop_enrollments`
and `cul_event_registrations`, and replaced every fabricated link/metric with
honest data or honest "not yet available" states.

**Additive only.** No existing files outside the feature folder were modified
except the four `culture.json` locale files (this feature's namespace) and
`culture.css` (this feature's stylesheet). No DB migration was required — all
eight `cul_*` bridge views and the needed SELECT/INSERT/DELETE grants for
`authenticated` already exist (verified live).

## Files created

- `cultureApi.ts` — data layer over `cul_*` bridge views. Result-envelope
  reads for events/tours/artworks/artists/films/workshops; zod-validated
  `enrollInWorkshop`/`unenrollFromWorkshop`/`registerForEvent`/
  `cancelEventRegistration` plus user-scoped `fetchMyEnrollments`/
  `fetchMyRegistrations`. All writes go through `supabaseAny` and rely on RLS
  (security_invoker views, `auth.uid() = user_id`).
- `localized.ts` — resolves localized JSONB fields {uz,ru,en} for the active
  language; `uz` and `uz-cyrl` both map to the Latin `uz` column (per canon),
  with uz→ru→en fallback.
- `cultureLabels.ts` — code→i18n-key maps for event_type / genre / category /
  art_form, boolean-column→a11y-code derivation for events & films, decorative
  (aria-hidden) emoji map, `formatUzs`/`formatRating` helpers.
- `useCultureData.ts` — read hooks (loading/error/empty/refetch) +
  `useWorkshopEnrollment` and `useEventRegistration` (user-scoped Sets with
  optimistic toggle and rollback-on-failure) + `useDisabilityLabel`.
- `CultureStates.tsx` — shared honest async-state primitives: shimmer
  skeletons (grid + list), error panel with retry, empty state. All carry
  `role`/`aria-live`/`aria-busy` and an sr-only label.

## Files rewritten (all in-feature)

- `CultureLanding.tsx` — hero stats are real counts (events/artists/tours);
  featured events & artworks come from the real catalogue; honest skeleton/
  empty states; quick-actions are a labelled `<nav>`; decorative emoji
  aria-hidden.
- `AccessibleEvents.tsx` — real events; `aria-pressed` type filters built only
  from event_types actually present; a11y badges derived from the real boolean
  columns; **real registration toggle** against `cul_event_registrations`
  (register = one click; cancel = confirm Dialog, destructive); `aria-live`
  status region; honest free/price/location.
- `CreativeWorkshops.tsx` — real workshops; **"Yozilish" performs a real
  insert** into `cul_workshop_enrollments`; enrolled state toggles and
  un-enrolling is gated behind a confirm Dialog; capacity honoured (full →
  disabled honest label); sign-in note when logged out; `aria-live`.
- `VirtualMuseums.tsx` — real tours; "Virtual turni boshlash" opens the real
  `tour_url` in a new tab **when present**, otherwise shows an honest disabled
  "being digitized" note (every seeded tour currently has `tour_url = NULL`).
- `AccessibleFilms.tsx` — real films; `aria-pressed` genre filters; a11y +
  content-warning badges from real columns; "Tomosha qilish" opens
  `stream_url` when present, else honest "available soon" note (all seeded
  `stream_url = NULL`).
- `ArtGallery.tsx` — real artworks joined to artist names via `artist_id`;
  `aria-pressed` category filters; price shown only when actually for sale with
  a price, otherwise an honest "not for sale" badge; tactile/audio-description
  badges from the real `accessibility_features` JSONB.
- `ArtistShowcase.tsx` — real artists, localized bio, real stat counts; see
  disability-display note below.
- `CulturePage.tsx` — unchanged router (verified correct; no fake data).

## Disability / medical badge approach (respectful, gated)

Requirement: render disability/medical badges ONLY from explicit public-bio
fields, never inferred or labelled by default.

Implementation in `ArtistShowcase.tsx`:
- The badge renders **only when** `cul_artists.disability_type` is a non-null
  value AND the code is in a known allow-list
  (`hearing|visual|mobility|cognitive|speech|chronic_illness`). Unknown/empty
  codes render nothing (we never leak a raw machine code).
- Of the 5 seeded artists, Gulnora Rasulova has `disability_type = NULL` — she
  correctly shows **no** context badge; no disability is inferred for her.
- Codes map to respectful, person-first localized labels via i18n
  (`disability.<code>`), e.g. "Has a hearing impairment" / "Eshitish qobiliyati
  cheklangan" rather than a bare clinical noun. The legacy hardcoded version
  printed blunt labels ("Kar", "Qo'l amputatsiyasi") inline for every artist;
  those are gone.
- `disability_type` is part of the public bio surfaced through the
  public-readable `cul_artists` view, i.e. self-declared catalogue context, so
  display is permitted under the rule — but still gated behind a present value.

## Accessibility (WCAG 2.2 AAA intent)

- Filters use `aria-pressed` + `role="group"` with a labelled group; the active
  filter is programmatically conveyed.
- `aria-live="polite"` regions announce enroll/register updates; busy buttons
  show "Saqlanmoqda…".
- All decorative emoji are wrapped `aria-hidden`; a11y feature icons are
  `<li>`s with an sr-only text label and a visible `title`.
- Confirm Dialogs (cancel registration / un-enroll) reuse the AAA `Dialog`
  (focus trap, Escape, focus restore, labelled/described).
- Buttons keep 40–44px min touch targets; added `:focus-visible` 3px outlines
  for chips/links/back/buttons; `prefers-reduced-motion` disables transforms,
  transitions and the skeleton shimmer.
- Lowered several muted greys from `#6b7280`→`#4b5563` for stronger contrast on
  body copy.

## Honesty / no-fabrication

- No fabricated rows, counts, prices, ratings, artists or "people". Every value
  is read live from the seeded DB.
- NULL `tour_url` / `stream_url` → explicit honest "being digitized" /
  "available soon" states, never dead buttons or fake links.
- Read failures surface an error panel with retry; empty results surface honest
  empty states.

## Writes follow canon

- zod-validated payloads; `useAuth` gating (toast + early return when signed
  out); loading state on buttons; success/error toasts (sonner); destructive
  actions (cancel registration, un-enroll) require a confirm Dialog.
- Optimistic toggle with rollback on failure for both enroll and register.

## i18n

- `culture` namespace expanded from 3 keys to **133 keys** in all four locales
  (`uz`, `uz-cyrl`, `ru`, `en`) — real translations; `uz-cyrl` is the Cyrillic
  script of the `uz` strings. Key parity verified (133/133/133/133, all parse).
- Namespace was already registered in `packages/i18n/src/index.ts` — no
  registration change needed.

## Verification

- Type-check (own files): `tsc --noEmit` — **0 errors in `features/culture/**`**
  (exactOptionalPropertyTypes-safe: Dialog `description` passed via conditional
  spread). Pre-existing/foreign errors elsewhere are out of scope.
- Lint (own files): `eslint src/features/culture/**` — **clean** (fixed one
  unused `Clock` import).
- DB: confirmed live that all 8 `cul_*` bridge views exist, are
  `security_invoker = true`, and grant SELECT/INSERT/DELETE to `authenticated`
  for the two user-scoped views. No migration authored; no DB writes executed.

## Shared / DB requests

- None. No shared (out-of-folder) files were touched and no schema changes were
  needed, so no `shared-requests-culture.md` or `db-requests-culture.sql` was
  created.
