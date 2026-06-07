# Shared Requests — sports feature

Owner agent: sports (apps/web/src/features/sports, namespace `sports`).
Date: 2026-06-07.

These are cross-cutting requests for things outside the sports folder's ownership
(DB schema, shared tables). No schema was executed by this agent.

## 1. No trainer-booking table — booking recorded via `notifications`

**Context.** The mission asked for "Book trainer → honest contact reveal (real
trainer contact fields if present) or booking-record via notifications + shared-
request note (no trainer-booking table — check migration first)."

**Findings (verified against live DB `dlvcdapagepotuzwhzzr`):**
- `sports.trainers` / `public.sp_trainers` has **no contact fields** (no email,
  phone, or `contact_info`) and seeded rows have `user_id IS NULL`.
- There is **no trainer-booking / appointment table** anywhere in the schema.

**Decision (implemented, additive, honest):**
- "Request a session" (`bookTrainer` in `sportsApi.ts`) inserts a real row into
  the existing `public.notifications` table (`type = 'sports_trainer_booking'`,
  RLS: `user_id = auth.uid()`), and the UI states plainly that the request is
  *recorded* and the IMKON sport team will follow up — no fabricated instant
  confirmation, no invented contact details.

**Requested follow-up (schema owner):**
- Add a first-class `sports.trainer_bookings` table
  (`id, user_id, trainer_id, requested_at, preferred_slot, status, message`)
  with RLS (`user_id = auth.uid()` for owner; trainer/admin read), plus a public
  bridge view `public.sp_trainer_bookings` mirroring the `sp_*` security_invoker
  pattern. Once it exists, point `bookTrainer` at it (keep the notification as a
  side-effect). This is additive; current behavior keeps working until then.
- Optionally add public, non-PII trainer contact/booking channel fields to
  `sports.trainers` (e.g. `booking_url`, `public_email`) if trainers consent, so
  a genuine direct-contact reveal becomes possible.

## 2. Catalog already reachable via public bridge views (no request needed)

The `public.sp_activities | sp_programs | sp_trainers | sp_teams | sp_events |
sp_team_members | sp_user_programs | sp_workout_sessions` bridge views and grants
already exist (security_invoker, RLS-scoped) and are sufficient for every read
and write the sports UI performs. No additional DB work was required for catalogs,
team join/leave, program enroll, or workout CRUD.
