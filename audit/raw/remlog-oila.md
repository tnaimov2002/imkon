# Remediation Log — Oila (Family Hub) (`oila`)

Route: `/dashboard/oila` · Feature folder: `apps/web/src/features/oila`
Namespace: `oila` (expanded from `{}` empty skeleton → 7 groups, full parity ×4 locales)
DB: live, RLS-scoped public tables — no migration required.

## Summary

Every one of the five Oila screens (hub, members, calendar, resources, chat) was
a fully mocked prototype: hardcoded `DEMO_*` arrays held in local `useState`,
adds/removes/messages lost on navigation, several primary controls dead with no
handlers (document upload, per-row download/open, chat attach), a fabricated
invite link literal (`imkon.uz/oila/invite/ABC123`), invented hero stat counters
(`2,450+` families), and a **false security claim** that "all family data is
encrypted and access-controlled" despite there being no backend at all.

All five screens now read/write the live, RLS-scoped tables that already exist
in the DB (`family_members`, `family_events`, `family_messages`,
`account_delegations`) and real Supabase Storage objects. Every fabricated
value, dead control, and false claim is gone. The hub's trust banner now states
the **accurate** guarantee (per-account rows protected by Supabase Row Level
Security), not a fictional encryption claim.

**Additive only.** Outside the feature folder, the only files touched are this
feature's four `oila.json` locale files (its own namespace). No DB migration was
authored or executed. The `oila` namespace was already registered in
`packages/i18n/src/extraNamespaces.ts`.

## Data model & honesty

This is a **single-account household workspace**: every row belongs to the
signed-in account holder (`user_id = auth.uid()`). The UI copy is honest about
this throughout — most notably the chat screen, which is presented as the
account holder's **private notes board** (reminders/decisions), NOT a
multi-user realtime chat. No fake "online" status, no fabricated participant
count, no fake read receipts.

Live tables used (verified present; no migration needed):
- `family_members` (ALL: user_id = auth.uid())
- `family_events` (title, description, starts_at, ends_at, location, member_ids[])
- `family_messages` (author_name, content) — single-account board
- `account_delegations` (real invites, relationship='family', honest `pending`)

Resources live in the existing private `campaign-documents` bucket under
`${user.id}/family/<category>/` with real signed-URL download/open.

## Files created (in-feature, by earlier sub-tasks)

- `oilaApi.ts` — Result-envelope data layer. zod-validated CRUD for members,
  events, messages, invites; storage upload/list/signed-URL/delete for
  resources; `fetchStats` real per-user counts. All via `supabaseAny`, RLS-gated.
- `useOilaData.ts` — user-scoped read hooks (loading/error/data/refetch) for
  members/events/messages/resources/invites + `useOilaStats`. Reads run only
  when a user is present; never fabricate data.
- `OilaDialog.tsx` — accessible modal primitive: `role="dialog"` +
  `aria-modal="true"` + `aria-labelledby`, focus trap (Tab/Shift+Tab), Escape to
  close, focus restore to the trigger, initial focus into the dialog, body-scroll
  lock, backdrop-click close (mousedown on backdrop only).
- `useReducedMotion.ts` — true when OS `prefers-reduced-motion` OR the platform
  `data-reduce-motion="true"` flag is set; live-updates via matchMedia +
  MutationObserver.

## Files rewritten (all in-feature)

- `FamilyMembers.tsx` — real read/insert/delete against `family_members`;
  destructive remove behind a confirm Dialog; **real invite** creates an
  `account_delegations` row (relationship='family', status='pending', 7-day
  expiry) with an honest pending list + revoke — no fake token/URL; loading
  skeletons, error+retry, empty state; full i18n.
- `FamilyCalendar.tsx` — real CRUD against `family_events`; month grid +
  upcoming/selected-day list from real rows; locale-aware month/weekday names
  via `Intl.DateTimeFormat` (replacing hardcoded Uzbek arrays); accessible
  add/remove Dialogs; honest loading/error/empty.
- `FamilyResources.tsx` — real file-picker upload to storage, real listing, real
  signed-URL download + open-in-tab, confirmed delete; the previously-dead
  "Upload"/"Download"/"Open" controls are all wired; filter chips expose
  `aria-pressed` + a non-color check affordance; size/MIME guards; full i18n.
- `FamilyChat.tsx` — **was** `DEMO_MESSAGES` + fake online status + fake read
  receipts + dead attach buttons. Now: real list/insert against
  `family_messages` with optimistic append + rollback on failure; honest
  "private notes board" framing + privacy note; dead attach buttons removed;
  auto-scroll respects `prefers-reduced-motion`; locale-aware date/time; loading
  skeletons, error+retry, empty state; full i18n.
- `OilaHub.tsx` — feature-card counts now come from REAL per-user counts
  (`useOilaStats`) with honest zeros and a loading label; the fabricated hero
  "platform totals" block (`2,450+` etc.) was **removed entirely**; the trust
  banner's false "encrypted/access-controlled" claim is **replaced** with an
  accurate RLS-backed privacy statement; full i18n.
- `OilaPage.tsx` — unchanged router (verified correct; no fake data).

## The false trust claim — fixed

Old (false): "Barcha oilaviy ma'lumotlar **shifrlangan** va faqat ruxsat
berilgan a'zolarga ko'rinadi" (all family data is **encrypted** and visible only
to authorized members) — untrue, there was no backend.

New (accurate, all 4 locales): family data is tied only to your account and
protected by **Supabase Row Level Security (RLS)** so only you can see it;
sharing happens only with members you invite and who accept. No encryption claim
is made because none is implemented; the statement matches the real guarantee.

## Accessibility (WCAG 2.2 intent)

- All four modals route through `OilaDialog`: aria-modal, aria-labelledby, focus
  trap, Escape, focus restore, body-scroll lock.
- Resource filter chips and the "All" chip expose `aria-pressed` + a visible
  check icon (state no longer color-only).
- Chat auto-scroll uses `behavior: 'auto'` under reduced-motion; a global
  `@media (prefers-reduced-motion: reduce)` block disables transitions,
  transforms, the modal slide-up, the skeleton shimmer and the spinner.
- Added `:focus-visible` 3px outlines for cards/buttons/chips/inputs/calendar
  days/dialog close.
- Calendar day buttons carry `aria-pressed` + a descriptive `aria-label`
  (day + event count). Chat log is `role="log"` + `aria-live="polite"`.
- Honest skeleton / error (role="alert" + retry) / empty states on every screen.
- Decorative icons are `aria-hidden`; every icon-only control has an aria-label.

## Honesty / no-fabrication

- No `DEMO_*` arrays remain; every value is read live from the DB/storage.
- No fake invite token/URL — a real `account_delegations` row is created and the
  pending state is shown honestly (with revoke).
- No invented platform metrics — the fabricated hero counters were deleted.
- Chat never fabricates online status, participant counts, or read receipts.
- Upload/download/delete failures surface sonner error toasts; nothing reports
  fake success.

## Writes follow canon

- zod-validated payloads in `oilaApi.ts`; `useAuth` gating (toast + early return
  when signed out); button loading/`disabled`/`aria-busy`; success/error toasts
  (sonner); destructive actions (remove member/event/resource) require a confirm
  Dialog. Chat send is optimistic with rollback + draft restore on failure.

## i18n

- `oila` namespace expanded from `{}` to 7 top-level groups
  (`common`, `hub`, `members`, `invite`, `calendar`, `resources`, `chat`),
  including dynamic sub-keys (relationship.*, invite.scope/scopeHint/status.*,
  resources.category.*). Real translations in all four locales
  (`uz`, `uz-cyrl`, `ru`, `en`); `uz-cyrl` is the Cyrillic script of `uz`.
- Verified: all four files parse and share identical top-level key sets.
- Locale-aware date/time/month formatting via `Intl.DateTimeFormat` with the
  active language (uz-cyrl falls back to `uz` for Intl, which has no cyrl data).

## Verification

- Type-check (own files): `tsc --noEmit -p apps/web/tsconfig.json` —
  **0 errors in `features/oila/**`** and in the 4 `oila.json` locales.
  Fixed during this pass: missing `Check` import (FamilyResources), a
  `FileObject[]`→`Record<string,unknown>[]` cast routed through `unknown`, and
  an `exactOptionalPropertyTypes` violation on storage `contentType` (built the
  upload options object conditionally instead of passing `undefined`).
- Lint (own files): `eslint src/features/oila/` — **clean**. Fixed: unused `X`
  import (FamilyMembers) and three `React.<EventType>` references swapped to
  named `type` imports from `react` (FamilyChat, FamilyResources, OilaDialog) to
  match the repo convention and satisfy `no-undef`.
- No DB migration authored or executed; no writes run from this agent.

## Shared / DB requests

- `shared-requests-oila.md` — optional dedicated `family-documents` bucket
  (with a feature-detect contract; current code keeps working on
  `campaign-documents`), optional `family_resources` metadata table, and the
  out-of-scope invite-email/acceptance flow (owned by delegations/multi-account).
- `db-requests-oila.sql` — DRAFT (not executed): optional `public.family_resources`
  table + owner-only RLS, and notes for the optional `family-documents` bucket.
  None required for the shipped remediation.
