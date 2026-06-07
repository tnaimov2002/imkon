# Shared requests — multi-account

Feature folder: `apps/web/src/features/multi-account`
Namespace: `multi-account`
Author: multi-account remediation agent

These items are outside this feature's file-ownership (shared schema / cross-feature
surfaces). The feature ships with graceful feature-detection meanwhile, so nothing
is blocked — but addressing them would close honest-data gaps.

## 1. No PostgREST-exposed audit surface (HIGH)

The `audit.*` schema is **not** exposed via PostgREST, so the client cannot read
or write a real audit trail. As instructed, the feature records account-context
switches and consent decisions as honest entries in `public.notifications`
(`type = 'system'`) and reads them back as the "Audit log" section.

Requested:
- Either expose a read-only audit view in `public` (e.g.
  `public.account_activity_log` over `audit.log` filtered to `auth.uid()`), or
- Provide a SECURITY DEFINER RPC `public.log_account_event(p_action text, p_detail jsonb)`
  that writes to `audit.log`, plus a matching read RPC/view.

When available, swap `recordAuditEvent` / `fetchAuditEvents` in
`lib/multiAccountApi.ts` to the real audit path. The notifications fallback can
remain as a user-facing mirror.

## 2. No public way to resolve a user display name by id (MEDIUM)

`account_delegations.grantee_id` / `grantor_id` and `ent_tenant_users.user_id`
reference `auth.users`, which is not PostgREST-exposed, and there is no public
profile-by-id lookup with appropriate RLS. Consequences in this feature:
- Incoming requests show the requester's short id + the grantor-supplied
  message/relationship/scope instead of a name.
- Business/tenant co-members and the audit grantor are shown by short id.

Requested:
- A privacy-respecting `public.public_profiles` view (id, display_name, avatar_url)
  readable for ids the caller has a relationship with (delegation counterpart or
  shared tenant), OR an RPC `public.resolve_user_label(p_ids uuid[])`.

When available, join it client-side in `fetchIncomingDelegations`,
`fetchTenantCoMembers`, and the audit grantor display.

## 3. account_delegations: link grantee_id on accept + enforce expiry (MEDIUM)

Today a grantor creates a delegation by `grantee_email`; `grantee_id` stays null
until resolved. The grantee RLS read policy is `grantee_id = auth.uid()`, so a
pending invite addressed only by email is **not visible** to the invited user
until `grantee_id` is populated.

Requested (DB / edge, not in this feature's ownership):
- A trigger or edge function that, on user signup/login, links pending
  `account_delegations` rows where `grantee_email = auth.email()` by setting
  `grantee_id = auth.uid()` (so invites become visible to accept).
- A scheduled job to flip `status` to `'expired'` when `expires_at < now()`.

The feature already writes `expires_at` and `grantee_email`; it just needs the
server-side linking + expiry to be fully end-to-end.

## 4. ent_tenant_users / id_user_roles / id_roles have RLS disabled (LOW / security note)

These are read-only reference tables consumed here with `supabaseAny`. They
currently have RLS **disabled** (confirmed via pg_class.relrowsecurity = false).
Reads work, but enabling RLS with read policies scoped to the current user would
be safer. Not changed here (outside feature ownership; additive-only).

## No new edge function requested

This feature did not need a new edge function. The grantee-linking + expiry job
(item 3) is the natural place for one if the platform team prefers that over a
DB trigger.
