# Remediation Log — buddy (`/dashboard/buddy`)

Namespace: `buddy` · Feature folder: `apps/web/src/features/buddy`

## Summary

When this remediation started, the data layer (`lib/buddyApi.ts`, `lib/useBuddyData.ts`,
`lib/labels.ts`) and four components (`BuddyLanding`, `BuddyFind`, `MyBuddy`, `BuddyChat`)
had already been wired to real Supabase data with i18n, RHF+zod, useAuth, sonner, and a11y
states — but the `buddy` i18n namespace was an empty `{}`, and **three components plus the
orchestrator were still the original static mockups** flagged in `buddy.json` (P1):

- `BecomeBuddy.tsx` — theatre wizard, success screen reached via `setStep(4)`, nothing persisted.
- `BuddyCheckIns.tsx` — hardcoded check-in history, no way to create one.
- `BuddyCircles.tsx` — 8 hardcoded circles, dead Join/Full buttons.
- `BuddyPage.tsx` — did not pass the `onGoFind` prop the wired `MyBuddy` now requires.

This pass made every primary buddy flow real and honest, and populated all four locales.

## Files changed (all within owned folder + `buddy` namespace)

| File | Change |
|------|--------|
| `apps/web/src/features/buddy/BecomeBuddy.tsx` | Full rewrite: 4-step RHF+zod wizard; step 4 success gated on a real `submitBuddyApplication` insert; eligibility + training ack + bio + help-area toggles captured; honest video "not yet integrated" disclosure; a11y (labels, aria-pressed chips, aria-busy, step status, error banner). |
| `apps/web/src/features/buddy/BuddyCheckIns.tsx` | Full rewrite: real history from active match's `notes` JSON via `readCheckIns`; "log a check-in" RHF+zod form persisted via `addCheckIn`; honest empty / pending / no-buddy / error states; accessible mood radiogroups; aria-live status. |
| `apps/web/src/features/buddy/BuddyCircles.tsx` | Full rewrite: real `public.chapters` list + `chapter_memberships` join/leave via `joinCircle`/`leaveCircle`; loading/error/empty states; capacity-aware Join with disabled "Full" + stated reason; sonner toasts; semantic `<ul>`/`<li>`, labelled cards. |
| `apps/web/src/features/buddy/BuddyPage.tsx` | Pass `onGoFind` to `MyBuddy` and `BuddyCheckIns`. |
| `apps/web/src/features/buddy/lib/buddyApi.ts` | Additive: `checkInFormSchema` + `CheckInFormValues` + `toCheckInInput()` (form-friendly, no `z.coerce` so RHF input/output types align); changed `buddyApplicationSchema.eligibilityConfirmed` from `z.literal(true)` to `z.boolean().refine(...)` to keep the inferred type `boolean`. Removed unused `supabase` import (lint). |
| `apps/web/src/features/buddy/lib/useBuddyData.ts` | Additive: re-export `selectActiveMatch`, `selectPendingRequest`, `partnerIdOf`, `readCheckIns` from `buddyApi` so the existing `BuddyFind` import (`from './lib/useBuddyData'`) resolves — fixed a pre-existing TS2305 build break in a buddy file. |
| `apps/web/src/features/buddy/BuddyFind.tsx` | Removed unused `CheckCircle2` import (lint). |
| `packages/i18n/src/locales/{en,uz,uz-cyrl,ru}/buddy.json` | Populated the entire `buddy` namespace (was `{}`) — 207 keys each, identical structure, real translations (uz-cyrl = Cyrillic of uz). Covers ALL keys used by the previously-wired files too (hero/stats/how/stories/nav/find/myBuddy/chat/enums) plus the newly wired checkIns/become/circles. |

## Honest-modeling decisions (no DDL executed; drafted in `db-requests-buddy.sql`)

The live schema (verified via Supabase MCP) has `buddy_matches`, `chapters`,
`chapter_memberships`, `platform_statistics`, `chat_conversations`/`chat_messages`,
and RPC `get_public_profiles(p_ids uuid[])`. There is **no** `buddy_applications`,
`buddy_check_ins`, or `chapters.capacity`. Rather than fabricate or add DDL, the
existing service layer persists:

- **Become-a-buddy application** → a real `buddy_matches` row (`match_type='mentorship'`,
  `buddy_id = applicant`, `status='searching'`, payload in `notes` as
  `buddy_application_v1`). RLS-valid: policy `auth.uid() = requester_id OR auth.uid() = buddy_id`.
- **Check-ins** → appended to the active match row's `notes` JSON
  (`buddy_checkins_v1`). Real, user-scoped persistence on an RLS-protected column.
- **Circle capacity** → fixed client soft-cap `CIRCLE_CAPACITY = 8` (chapters has no
  capacity column); "Full" is honest relative to it.

`db-requests-buddy.sql` drafts proper `buddy_applications`, `buddy_check_ins` tables
(with RLS) and a `chapters.capacity` column for a future migration.

## Honesty / anti-fabrication

- **No fabricated matches**: matching persists a genuine `searching` request and shows a
  pending "we'll notify you when matched" state. Real partners only appear once a row
  gains `buddy_id` + `matched/active` status (rendered via `get_public_profiles`).
- **No fake success**: `BecomeBuddy` step 4 and check-in save only render after a
  successful Supabase write; failures show an error banner + toast.
- **Video calling**: honestly disclosed as "not yet integrated" (banner + info note) in
  both `MyBuddy` and `BecomeBuddy`; never simulated.
- **Stats**: `BuddyLanding` already reads `platform_statistics` (real) with graceful
  unavailable/empty states — left as-is.

## RLS verification (Supabase MCP, project dlvcdapagepotuzwhzzr)

- `buddy_matches` ALL: `((auth.uid() = requester_id) OR (auth.uid() = buddy_id))` — search
  request, application insert, and check-in update all satisfy it.
- `chapter_memberships` ALL: `(auth.uid() = user_id)` — join insert / leave delete satisfy it.
- `get_public_profiles(p_ids uuid[])` exists with the exact signature used.
- All referenced `chapters` / `buddy_matches` / `platform_statistics` columns exist as used.

## Accessibility (WCAG 2.2)

- Selection / toggle controls are real `<button>`s with `aria-pressed`; mood selectors use
  `role="radiogroup"`/`role="radio"` + `aria-checked` and screen-reader labels.
- All form controls have programmatic `<label htmlFor>` / `id` associations (via `useId`).
- `aria-live="polite"` status regions for submit/save; `aria-busy` on async buttons.
- Loading skeletons, error (`role="alert"` + retry), empty, and pending states everywhere.
- Disabled "Full" circle button carries `aria-disabled` + `title` reason (not colour alone).
- `prefers-reduced-motion` already handled in `buddy.css`.

## Verification

- **Type-check**: `npx tsc --noEmit` → filtered for `features/buddy` → **NO_BUDDY_ERRORS**
  (own files clean; foreign errors in other features are not in scope).
- **Lint**: `npx eslint src/features/buddy/` → **0 problems** (fixed the 2 pre-existing
  unused-import errors in `BuddyFind.tsx` and `buddyApi.ts`).
- **i18n parity**: all four locales parse and have identical 207-key structures
  (en/uz/uz-cyrl/ru, missing=0, extra=0); spot-checked dynamic keys present.

## Cross-folder / shared

None required — all changes are within `apps/web/src/features/buddy/**` and the already
registered `buddy` i18n namespace (`packages/i18n/src/extraNamespaces.ts` already lists
`buddy` and imports the four locale files). No `shared-requests-buddy.md` needed.
