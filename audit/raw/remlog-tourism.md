# Remediation Log — tourism

Feature: tourism · Route: /dashboard/tourism · Namespace: `tourism` (extended) · Date: 2026-06-07

## Scope of this task
Finish the tourism remediation: replace the last fabricated surface (AccessibleHotels mock array + dead "Band qilish" button) with real `tour_hotels` data and a real, user-scoped booking flow into `tour_bookings`; expand i18n to all four locales; harden a11y/CSS. The other four screens (Landing, Destinations, Transport, Guides) and the data layer were already wired to real data in prior tourism tasks.

## Live DB grounding (verified via Supabase MCP, project dlvcdapagepotuzwhzzr)
- `tour_hotels`: 4 rows (Tashkent City / Samarkand Plaza / Bukhara Saroy / Khiva Atalik). **Every `booking_url` is NULL** → booking must use a real `tour_bookings` insert, not an external link.
- `tour_travel_guides`: every `download_url` NULL → PDF stays honestly aria-disabled "being prepared".
- `tour_bookings`: `is_insertable_into = YES`; RLS `auth.uid() = user_id` on SELECT and INSERT WITH CHECK → real persistence confirmed.
- Bridge-view columns for `tour_hotels` / `tour_bookings` / `tour_destinations` match the row types in `tourismApi.ts` exactly.
- All seeded codes (accessibility_features, categories, transport_types, topics) are mapped in `tourismLabels.ts` and have i18n labels.

## Changes

### 1. `AccessibleHotels.tsx` — rewrite (CRITICAL)
- **Before:** hardcoded `HOTELS` array of 8 fabricated hotels (including real brand names Hilton/Hyatt/Lotte with invented prices/ratings/rooms); `Band qilish` button had no handler; emoji-only a11y badges and `⭐`-repeat stars with no text alternative.
- **After:** reads real `tour_hotels` via `useHotels()`; de-dupes by id; loading/error/empty states via `TourismStates`; star count + accessibility emoji carry `sr-only` localized text alternatives; price/rooms/rating render only when present (honest "Narx aniqlanmoqda" otherwise). `Band qilish` opens the booking dialog (`aria-haspopup="dialog"`). Hotels the user has already requested (from `useBookings().bookedHotelIds`) show an honest "Soʻrov yuborilgan" status badge instead of a duplicate-able button.

### 2. `BookingDialog.tsx` — new (CRITICAL)
- Real booking form: check-in/check-out dates (min = today; check-out min = check-in), guests (1–20), optional accessibility needs (codes merged from the hotel's own `accessibility_features` plus a common set).
- Validates with the shared zod `bookingSchema` (date order, party-size bounds) before calling `useBookings().book`, which performs a real insert into `tour_bookings` with `status: 'pending'`.
- Computes a nights × `price_per_night` estimate **only when a real price exists** — no invented numbers; otherwise shows "estimate after dates" copy.
- Honest disclaimer: "Bu band qilish soʻrovi. Tasdiqlanmagan — operator … tasdiqlaydi." Sign-in gate disables submit and shows a note when not authenticated.
- a11y: every input `<label>`-ed and required-marked; errors via `role="alert"` + `aria-describedby`; running estimate in an `aria-live="polite"` region; lives inside the focus-trapped dialog.

### 3. `TourismDialog.tsx` — new (HIGH)
- Accessible modal primitive: `role="dialog"`, `aria-modal`, `useId()`-based `aria-labelledby`/`aria-describedby` (avoids the UI-kit `Dialog`'s hardcoded duplicate `id="dialog-title"` and English-only `aria-label="Close dialog"`). Focus trap (Tab/Shift+Tab), Escape to close, focus restore to trigger, body-scroll lock, i18n close label. Modeled on the established `OilaDialog` pattern.

### 4. `tourismApi.ts` — comment fix (CRITICAL, pre-existing bug)
- The JSDoc header contained `cul_*/usl_*`; the `*/` inside it prematurely closed the block comment, so the whole module failed to compile (cascade of TS1005/TS1434). Replaced with `cul_ / usl_`. No logic change. This was the gating compile error for the feature.

### 5. `tourism.css` — additive (MEDIUM)
- Added the classes referenced by both existing and new components that previously had no styles: `tr-sr-only`, page-title/sub, rating/price meta, `tr-stars-badge`, `tr-booked-note`, quick-action cards, transport rows, `tr-pending` (PDF), skeletons, empty/error states, the full modal dialog, form fields/inputs/labels/hints, accessibility-need chips, booking estimate, inline notes, form error, disclaimer — plus a `prefers-reduced-motion` block. Purely additive; no existing rules changed.

### 6. i18n — `{uz,uz-cyrl,ru,en}/tourism.json` (HIGH)
- Expanded each locale from 4 keys to **111 keys** with real translations. `uz-cyrl` is the Cyrillic transliteration of the `uz` Latin source. Covers hero, nav, destinations, hotels, transport, guides, the full booking form, category / transport_type / topic / a11y code labels, state, errors, and toasts.
- Key parity verified by script: 111 / 111 / 111 / 111, no missing or extra keys in any locale.

## Honesty (hard rule 2)
- No fabricated hotels/prices/ratings remain — every value is read from the seeded DB or shown as an honest TBD/empty state.
- Booking creates a real `tour_bookings` row with `status: 'pending'`; the UI never claims confirmation, only "operator will confirm".
- Seed `booking_url` and `download_url` are all NULL → booking uses the DB insert path and PDFs stay aria-disabled "being prepared"; nothing links to a fabricated file.

## Writes (hard rule 3)
- zod validation (`bookingSchema`) + `useAuth` (user_id injected by the hook) + RLS-scoped insert + loading (`submitting`) + success/error toasts (sonner). The booking dialog itself is the confirm step before the write.

## Verification (hard rule 8)
- `tsc --noEmit`: no errors in `features/tourism` (own files clean).
- `eslint src/features/tourism/`: exit 0, 0 errors, 0 warnings.
- i18n parity: 111 keys across all four locales (validated by script).
- DB write path: `tour_bookings` `is_insertable_into = YES`, RLS verified live.
- Foreign tsc errors in other features (not in `features/tourism`) are not mine per the concurrency gate.

## File ownership / shared / DB
- All changes are within the `tourism` feature folder and the `tourism` i18n namespace.
- No shared files edited → no `shared-requests-tourism.md`.
- No DB migration needed (bridge views + RLS already present and verified live) → no `db-requests-tourism.sql`.
- No git operations performed.
