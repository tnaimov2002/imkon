# Remediation log — events feature

Feature: `events`  ·  Route: `/dashboard/events`  ·  Namespace: `events`
Folder: `apps/web/src/features/events`  ·  Date: 2026-06-07
Live project: imkon (dlvcdapagepotuzwhzzr)

---

## Goal

Turn the events feature from a non-functional mock UI shell into a fully
real-data feature: Landing / Calendar / Detail / My-events from real queries,
registration -> real `event_registrations` insert with a real (derived) ticket
reference, an honest "submit for review" Create wizard (because `public.events`
has no user INSERT policy), real calendar filters, and full a11y + i18n.

## DB verification (live, before coding)

- `public.events` RLS: `SELECT` only — `Events viewable by all` (`qual = true`).
  **No INSERT/UPDATE/DELETE policy for users.** => Create must be submit-for-review.
- `public.event_registrations` RLS: `ALL` where `auth.uid() = user_id`.
  Columns: `id, event_id, user_id, accommodations_needed, status (default 'registered'), created_at`.
  **No ticket column** => derive ticket ref from registration id.
- `public.notifications` RLS: insert/select/update/delete own. Used by the
  submit-for-review flow.
- Live rows: 4 events, all `status='upcoming'` but `start_time` in the past
  (Apr 30 – May 14 2026) relative to 2026-06-07 => UI honestly shows empty
  "no upcoming" on Landing and lists them under "Past" in My-events.

## Files changed this task

| File | Change |
|------|--------|
| `apps/web/src/features/events/MyEvents.tsx` | Rewrite: real `useMyRegisteredEvents()`, upcoming/past split by real `start_time`, derived ticket ref, keyboard `<button>` rows, signed-out/loading/error/empty states. Removed fake codes + star ratings. |
| `apps/web/src/features/events/EventCreate.tsx` | Rewrite: honest 4-step submit-for-review wizard, zod-validated, `useSubmitEvent()` -> real notification insert, `aria-current="step"` indicator, labeled fields, `role=alert` errors, honest "Submitted for review" state. Removed fake "Tadbir yaratildi!". |
| `apps/web/src/features/events/events.css` | Expanded the stub to the full stylesheet the rewritten components use; added `.evt-sr-only`, `:focus-visible` rings, >=44px targets, `prefers-reduced-motion`. |
| `packages/i18n/src/locales/uz/events.json` | Populated `events` namespace (real Uzbek Latin). |
| `packages/i18n/src/locales/uz-cyrl/events.json` | Populated (Cyrillic of uz). |
| `packages/i18n/src/locales/ru/events.json` | Populated (Russian). |
| `packages/i18n/src/locales/en/events.json` | Populated (English). |

> Note: `eventsApi.ts`, `useEventsData.ts`, `EventsPage.tsx`, `EventsLanding.tsx`,
> `EventsCalendar.tsx`, `EventCard.tsx`, `EventDetail.tsx`, `EventStates.tsx`,
> `eventLabels.ts`, `eventFormat.ts` were already correctly wired to real data in
> earlier tasks (#82, #83, #85) and were not modified here beyond consuming the
> new i18n/CSS. They were re-verified clean.

## How each behavior is real (no fabrication)

- **Reads:** Landing/Calendar/Detail use `useEvents()`/`useEvent(id)` over
  `public.events`. My-events uses `useMyRegisteredEvents()` (user-scoped join).
- **Event id threading:** `EventsPage` keeps `selectedEventId` in state; cards
  pass the real id via `onOpenEvent`; `EventDetail` reads the real row by id.
- **Registration:** `registerForEvent` inserts a real `event_registrations` row;
  the ticket reference is derived deterministically from the returned id
  (`EVT-<first 8 hex chars>`). Success is announced via `role=status aria-live`.
- **Cancel:** destructive -> focus-trapped confirm `Dialog`, optimistic with rollback.
- **Create:** no fabricated publish. zod-validated; `useSubmitEvent` records a real
  `notifications` row; honest terminal "Submitted for review".
- **Filters:** category/city/format/accessible derived from the real data set and
  applied client-side; format chips use `aria-pressed`, selects are labeled.

## Accessibility (WCAG 2.2 AAA intent)

- Cards and My-events rows are real `<button>`s with `aria-label`.
- Wizard step indicator `<ol>` with `aria-current="step"` on the active step.
- Every field has an associated `<label>` (htmlFor/id) or `aria-labelledby`;
  wizard uses `fieldset`/`legend` and grouped roles.
- Registration success: `role=status aria-live=polite` including the ticket ref.
- Validation/submit errors: `role=alert aria-live=assertive`.
- `:focus-visible` 3px outlines, `.evt-sr-only` utility, >=44px hit targets,
  `prefers-reduced-motion` fallback in CSS.

## Honest states

No fabricated events, registrations, ticket codes, attendance, or ratings.
Landing stats are computed from the real list. Create never claims publication.
Empty/loading/error/signed-out states are explicit everywhere.

## Verification

- **Type-check (own files):** `tsc --noEmit` — no diagnostics in `features/events/*`.
- **Lint:** `eslint src/features/events` — clean (fixed 1 unused import in MyEvents.tsx).
- **i18n:** all four `events.json` locales parse and cover every `t()` key used.
- Foreign (other-folder) tsc errors, if any, are out of scope per the concurrency rule.

## Follow-ups (handed off, not executed)

- `shared-requests-events.md` — provision a real organizer/submission path
  (recommended: `event_submissions` table + RLS); optional stored `ticket_ref`.
- `db-requests-events.sql` — DRAFT additive SQL for the above + optional sample
  date refresh so the upcoming list is non-empty. **Not executed.**
