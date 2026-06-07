# Shared / cross-cutting requests — digital-twin

These touch shared resources outside the digital-twin feature folder. Flagged
here rather than changed directly (file-ownership rule). No execution performed.

## 1. Reuse of `public.account_delegations` for family access (read + write)

`FamilyTwin.tsx` / `twinApi.ts` invite, list, and revoke family-access grants by
inserting/updating rows in the shared `public.account_delegations` table with
`scope IN ('documents','full')` and `relationship = 'family'`. This is a
deliberate reuse of the existing delegation system (per mission brief) rather
than a new twin-specific grants table.

- Columns relied on: `grantor_id`, `grantee_email`, `grantee_id`,
  `relationship`, `scope`, `status`, `created_at`, `decided_at`.
- RLS: writes are scoped to `grantor_id = auth.uid()` by the table's existing
  policies (same policies the multi-account feature depends on — see
  `audit/raw/shared-requests-multi-account.md`). No policy change requested.
- Behavioral note: the grantee receives access only after they accept the
  invitation (handled by the existing multi-account incoming-delegation flow);
  the twin feature only creates the pending invite and can revoke it.

No change to `account_delegations` is requested. This note exists so the owners
of that table know a second feature now writes `documents`/`full` scoped,
`family`-relationship rows.

## 2. `ai-chat` edge function (shared) — used read-only

`ScenarioPractice` invokes the existing `supabase/functions/ai-chat` for practice
dialogue with `context: 'general'`. No change to the function is requested. If a
dedicated `context: 'twin-practice'` system prompt is desired later, that would
be a function-owner change; the current general context works honestly today and
the UI degrades to an honest "AI unavailable" state on failure/fallback.

## 3. Bridge views — see db-requests-digital-twin.sql
The `public.twin_*` security_invoker bridge views live in the `public` schema
(shared namespace). Drafted as a DB request; not executed.
