# Remediation log — speakers-bureau feature

Feature: `speakers-bureau`  ·  Route: `/dashboard/speakers-bureau`  ·  Namespace: `speakers-bureau`
Folder: `apps/web/src/features/speakers-bureau`  ·  Date: 2026-06-07
Live project: imkon (dlvcdapagepotuzwhzzr)

---

## Goal

Turn the Speakers Bureau from a fully static mock (every card opened a single
hardcoded Aziz Raximov profile; invented people/fees/reviews/stats; two wizards
that fabricated success with a hardcoded quote and no DB writes) into a real,
honest, RLS-backed feature:
- Directory real from `public.speakers` (is_active=true) with real search/filter.
- Thread the speaker id so each card opens the right speaker.
- Become-a-speaker wizard -> real `speakers` insert with `is_active=false`
  (honest "under review"), optional intro video to `cv-files`.
- Booking wizard -> real `speaker_bookings` insert with a quote COMPUTED from
  `fee_policy` (never hardcoded) and an honest "speaker will respond" state.
- ARIA tabs, labelled controls, AAA a11y, full 4-locale i18n.

## DB verification (live, before coding)

- `public.speakers` columns: `id, user_id (nullable), full_name, bio (jsonb),
  topics text[], languages text[], region, formats text[], fee_policy
  (text: free|honorarium|paid), is_active (default true), created_at`.
  RLS: `speakers_read` SELECT where `is_active = true` (anon+auth);
  `speakers_own` ALL where `user_id = auth.uid()`.
  => become-a-speaker insert sets `user_id = auth.uid()`, `is_active = false`
     (stays out of the public directory until activated; applicant can read own row).
- `public.speaker_bookings` columns: `id, speaker_id, requester_id, organization,
  event_date (date), topic, format (default 'online'), message, status
  (default 'pending'), created_at`.
  RLS: `speaker_bookings_requester` ALL where `requester_id = auth.uid()`;
  `speaker_bookings_speaker_read` SELECT for the owning speaker.
  => booking insert sets `requester_id = auth.uid()`, `status = 'pending'`.
- Both tables EMPTY (0 rows) => honest skeleton/error/empty states; a 5-speaker
  demo seed is drafted (not executed) in `db-requests-speakers-bureau.sql`.
- Buckets: `cv-files` (private) exists => intro video uploads under
  `${user.id}/speaker/` (feature-detected; failure is non-fatal, profile still created).

## Honest-state decisions

- The schema stores NO concrete fee amount. `computeQuote(fee_policy)` therefore
  returns an i18n key only (`quote_free`/`quote_honorarium`/`quote_paid`) and the
  UI renders an honest statement ("exact amount agreed with the speaker"). No
  invented numbers, commission, travel costs, prepayment, or payment providers.
- No fabricated reviews / experience / media tabs — the profile shows only real
  bio / topics / languages / formats / region / fee_policy.
- Booking confirmation states the speaker decides and a response is not
  guaranteed; no payment is charged.

## Files changed this task

| File | Change |
|------|--------|
| `SpeakersBureauPage.tsx` | Thread `selectedSpeakerId` into Profile/Booking; cards open their own id (fixes single-hardcoded-profile bug). |
| `SpeakersLanding.tsx` | Real featured speakers from `useSpeakers({})`; removed fabricated stats + people; i18n + a11y. |
| `SpeakersDirectory.tsx` | Real list + real search (name+topics) + topic/format/fee filters; labelled controls; live result count; states. |
| `SpeakerProfile.tsx` | Real `useSpeaker(id)`; ARIA `Tabs` (Bio/Topics/Details); removed fake reviews/experience/media + hardcoded fee. |
| `SpeakerApply.tsx` | Real become-a-speaker: controlled+zod, inserts `speakers` (is_active=false), optional video to cv-files, honest under-review/live states, toasts. |
| `SpeakerBooking.tsx` | Real booking: controlled+zod, inserts `speaker_bookings` (pending), COMPUTED quote from fee_policy, honest "speaker will respond". |
| `speakersApi.ts` | NEW service layer: reads, become-a-speaker, booking, video upload, computeQuote, signed URL; zod + Result envelope. |
| `useSpeakersData.ts` | NEW hooks: useSpeakers, useSpeaker, useSpeakerTopics, useMySpeaker, useMyBookings. |
| `SpeakerStates.tsx` | NEW skeleton/error/empty state components. |
| `speakerLabels.ts` | NEW fee/format/status/language label helpers (i18n keys). |
| `localized.ts` | NEW localized jsonb resolver (uz/ru/en, uz-cyrl→uz). |
| `speakers.css` | Added focus rings, sr-only, inputs/filters, chips, steps, detail list, quote box, states, skeleton shimmer, clamp, spinner, reduced-motion. |
| `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/speakers-bureau.json` | Populated the namespace with real translations (all 4). |

## Verification

- Type-check (`tsc --noEmit`): own files CLEAN (filtered for `speakers-bureau`).
- Lint (`eslint`): own files CLEAN (0 errors) after fixing a `React.ReactNode`
  global-React reference in `SpeakerStates.tsx` (switched to `import type { ReactNode }`).
- All 8 locale JSON files parse as valid JSON; every component passes the
  `speakers-bureau` namespace to `useTranslation`.

## Notes / follow-ups

- Directory is empty until `db-requests-speakers-bureau.sql` (or real applications)
  populate `public.speakers`; the UI is honest about this today.
- There is no self-service path to flip `is_active` to true on an approved
  application; an admin/service-role activation note is included in the db-request.
- No shared-folder edits were required (all changes live in the feature folder
  and the already-registered `speakers-bureau` i18n namespace).
