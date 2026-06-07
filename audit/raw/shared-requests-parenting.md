# Shared-resource requests — parenting feature

Feature: parenting (`/dashboard/parenting`)
Namespace owned: `parenting`
Folder owned: `apps/web/src/features/parenting/`

## Cross-feature touchpoints (read-only / additive use, no edits to foreign code)

1. **`ai-chat` edge function** (deployed, shared)
   - Used read-only via `supabaseAny.functions.invoke('ai-chat', { body: { messages, context: 'general' } })`.
   - The parenting system framing is delivered as a leading `system` message in
     the `messages` array. The deployed function already honors a leading
     `system` message (uses it verbatim instead of its generic prompt) and
     auto-detects reply language from the last user message. No function change
     requested or made.

2. **`public.notifications` table** (shared, RLS: own rows)
   - Insert-only usage for the honest "request recorded" pattern on community
     group Join and meetup Register (identical pattern to mental-health groups).
   - No schema change requested. Columns used: user_id, title, body, type,
     is_read, action_url.

3. **`par_*` public bridge views** (parenting-owned base tables, already deployed)
   - Read: par_resources, par_community_groups, par_meetups.
   - Insert: par_coaching_conversations (coach turns).
   - Select/Insert/Update: par_parent_profiles (checklist).
   - All security_invoker=true with RLS auth.uid()=user_id. No change requested.

## DB requests (drafted, NOT executed)
See `audit/raw/db-requests-parenting.sql`. All entries are OPTIONAL/additive —
the shipped feature works against the current schema. Highlights:
- Preferred: dedicated `preparation_checklist jsonb` column on
  `parenting.parent_profiles` (+ view recreation). Interim: checklist stored
  under a namespaced key in the existing `support_network` jsonb.
- Optional: real `group_memberships` and `meetup_registrations` tables to
  replace the honest notification-based Join/Register pattern.

## Requests to other agents
None. No foreign-folder or foreign-namespace edits were required.
