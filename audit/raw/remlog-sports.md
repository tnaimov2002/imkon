# Remediation Log — sports (IMKON Sport va Fitness)

- **Feature:** sports — `/dashboard/sports`
- **Folder:** `apps/web/src/features/sports`
- **Namespace:** `sports`
- **Date:** 2026-06-07
- **DB project:** `dlvcdapagepotuzwhzzr` (imkon)
- **Constraint:** additive-only, no fabrication, no git, own-files-clean gate.

## What was wrong (from Phase-2 audit)

Every one of the 8 sub-screens was a fully-mocked UI shell: hardcoded inline
arrays, zero Supabase, no `useAuth`, no loading/error/empty states. Every primary
CTA (book trainer, join team, enroll program, add workout, complete workout) was a
dead button. The personal dashboard fabricated the user's stats/streaks. The
Paralympic screen invented named athletes with specific medal claims. i18n covered
only ~13 keys so non-Uzbek users saw Uzbek text. Many non-interactive cards had
`tabIndex={0}`/`role="button"` with no handler.

The audit's open question — "sports.* is a non-public schema unreachable through
`useSupabaseQuery`" — was answered: the live DB already exposes `public.sp_*`
`security_invoker` bridge views (RLS-preserving), the same pattern usl-translator
and mental-health use. The app now reads/writes through those via `supabaseAny`.

## What I built

New data layer (all additive):
- `localized.ts` — resolve `{uz,ru,en}` JSONB with uz fallback (uz-cyrl → uz Latin).
- `sportsApi.ts` — zod-validated, `Result<T>` envelope service: catalog reads
  (`fetchActivities/Programs/Trainers/Teams/Events`), `joinTeam`/`leaveTeam`
  (sp_team_members), `enrollProgram` (sp_user_programs), `logWorkout`/`deleteWorkout`/
  `fetchMyWorkouts` (sp_workout_sessions), and `bookTrainer` (real notification insert).
- `useSportsData.ts` — read hooks with loading/error/empty + `deriveRoutineStats`
  (real streak/minutes/sessions/active-days/weekly buckets from sessions).
- `sportsShared.tsx` — `SportsError/SportsEmpty/SportsSkeletonGrid`, decorative
  emoji map (aria-hidden), `formatUzs`, `eventDateParts`.

Rewrote all 8 screens to use real data + honest states + i18n + a11y.

## Honesty decisions (no fabrication)

- **Book trainer:** schema has **no trainer-booking table and no trainer contact
  fields** (`user_id` null on seed). "Request a session" inserts a real row into
  `public.notifications` (`type='sports_trainer_booking'`) and the dialog states
  the request is *recorded* — no fake instant confirmation, no invented phone/email.
  Follow-up logged in `shared-requests-sports.md`.
- **Team contact reveal:** teams **do** carry real `contact_info` (email/phone);
  revealed only for teams the user has actually joined.
- **Removed fabricated Paralympic athletes + medals** entirely. Replaced with real
  Paralympic disciplines from `sp_activities` + factual pathway steps + an explicit
  note that we do not list athletes/medals (points to the official committee).
- **Personal dashboard** is derived purely from real sessions/programs with an
  honest "start your first workout" empty state; guests get a sign-in prompt.

## Accessibility (WCAG 2.2)

- Removed all inert `tabIndex`/`role="button"` from non-interactive cards.
- Activity cards are now real expandable buttons (`aria-expanded`/`aria-controls`).
- Weekly chart: `role="img"` + localized text alternative; recent-workouts list is
  an `aria-live="polite"` region; events/teams updates announced.
- Confirm dialogs for join/leave/enroll/delete/book via the focus-trapping `Dialog`;
  destructive actions (leave, delete) use a distinct danger button.
- 44px touch targets, 3px visible focus rings, `prefers-reduced-motion` query,
  body text contrast raised (gray-600 → gray-700 / gray-500 → gray-600).

## i18n

`sports.json` expanded from ~13 keys to the full set in **all four** locales
(`uz`, `uz-cyrl` Cyrillic of uz, `ru`, `en`) — real translations. Namespace was
already registered in `packages/i18n/src/index.ts`.

## Files

Created: `localized.ts`, `sportsApi.ts`, `useSportsData.ts`, `sportsShared.tsx`.
Rewritten: `SportsLanding.tsx`, `ActivityDiscovery.tsx`, `TrainerDirectory.tsx`,
`StructuredPrograms.tsx`, `MyRoutineDashboard.tsx`, `TeamSportsHub.tsx`,
`ParalympicPathway.tsx`, `NutritionGuidance.tsx`, `sports.css`,
`packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/sports.json`.
Untouched: `SportsPage.tsx` (router + voice commands left intact; URL-as-state
sub-routing flagged as a future pass, out of additive scope).

## Verification

- `tsc --noEmit` (project-wide): **0 errors** (own files clean).
- `eslint src/features/sports/`: **0 problems** (fixed 4: unused vars + 1 irregular
  whitespace introduced during the first pass).
- All 4 `sports.json` and the edited `audit/raw/sports.json` parse OK.
- Live DB confirmed: `sp_*` bridge views queryable (6 activities, 4 programs,
  4 trainers, 3 teams, 3 events); `notifications` insert RLS = `user_id=auth.uid()`.

## Not done / follow-ups

- `sports.trainer_bookings` first-class table + `sp_trainer_bookings` bridge view
  (see `shared-requests-sports.md`) — schema owner.
- URL-as-state sub-routing in `SportsPage.tsx` (pre-existing local-state nav).
- DB seed has 0 team_members/user_programs/workout_sessions, so personal screens
  render their honest empty states until a user interacts — this is correct, not a bug.
