# Shared Requests — mental-health feature

These items require changes OUTSIDE the mental-health feature folder + its i18n
namespace (DB schema, shared hooks, routes, content). The feature has been coded
to tolerate their absence gracefully (honest empty / pending / disabled states).

## 1. Support-group membership table (DB) — MISSING

**Need:** There is no membership/join table for `mental_health.support_groups`.
The audit explicitly requires that "Join" must NOT fake a joined-state.

**Current honest behavior implemented:** `SupportGroupsHub` "Request to join"
inserts a `public.notifications` row (type `info`, action_url
`/dashboard/mental-health`) confirming the request was recorded locally, shows a
visible note that membership is not fully launched, and disables the button after
the request. It never claims the user has joined.

**Requested:**
- Add `mental_health.group_memberships` (id, group_id FK, user_id = auth.uid(),
  status enum `requested|approved|declined`, created_at) + RLS (user sees/creates
  own rows; facilitator/admin approves) + a PostgREST bridge view
  `public.mh_group_memberships` (security_invoker).
- Optionally a trigger/RPC to increment `member_count` on approval.

Once available, wire `requestGroupJoin` in `mentalHealthApi.ts` to insert into the
membership view and read real joined-state instead of local component state.

## 2. Content library / psychoeducation articles — MISSING

**Need:** Psychoeducation topics (`PsychoeducationHub`), self-help tool content
(`SelfHelpTools`), and family resources (`FamilyMentalHealth`) reference article
/ interactive content that does not exist in the DB. Canon lists no
`content.help_articles` exposed via PostgREST.

**Current honest behavior implemented:** Those cards are now non-interactive
informational cards (no fake cursor/tabindex/chevron) with an `aria-disabled`
"coming from content library" badge. No dead links.

**Requested:**
- A content table/view (e.g. `public.content_articles` or
  `public.mh_articles`) with localized `{uz,ru,en}` body + a category key matching
  the topic keys used in i18n (`depression`, `anxiety`, ... ; `meditation`,
  `breathing`, ...). Then these cards can link/route to real content.
- If interactive players (timed meditation, breathing animation, CBT thought-record
  form persisted to `mh_journal_entries`) are desired, they can be built inside the
  feature folder once a route/content source exists.

## 3. Crisis route (exists) — no change needed

`/dashboard/crisis` already exists (DashboardLayout nav). The in-feature crisis
panel and assessment escalation link to it via the existing `onGoCrisis`
navigation. No shared change required.

## Notes
- All `mh_*` bridge views verified live; columns match
  `supabase/migrations/202604220000700_mental_health_schema.sql` exactly.
- `notifications` columns used: user_id, title, body, type, is_read, action_url.
