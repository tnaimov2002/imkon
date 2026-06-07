# Shared Requests — Enterprise feature

## Status: no blocking shared changes required

All enterprise data access was achievable within the feature folder using the
already-existing public bridge views (`ent_tenants`, `ent_tenant_users`,
`ent_api_keys`, `ent_webhooks`, `ent_compliance_reports`) over the
`enterprise.*` schema. These views were created by a prior phase, are
`security_invoker=true`, and have INSERT/UPDATE/DELETE granted to
`authenticated`, so the base-table owner-scoped RLS is enforced. No migration
and no edge function were authored for this batch.

## Informational notes for the orchestrator

1. **Canon hook limitation (already known, not introduced here).**
   `apps/web/src/hooks/useSupabase.ts` `useSupabaseQuery` ignores the `schema`
   option and its realtime subscription hardcodes `schema: 'public'`. The
   enterprise feature therefore does NOT use that hook for `enterprise.*`; it
   uses a dedicated `enterpriseApi.ts` service layer against the `ent_*` public
   views via `supabaseAny`. No fix requested — just flagging that the hook's
   `schema` option remains a no-op for any future feature touching non-public
   schemas.

2. **Future enhancement (non-blocking): real API usage telemetry.**
   The API Management "Usage statistics" panel currently shows an honest
   "telemetry not connected yet" pending state instead of fabricated metrics. If
   an API-gateway metrics source (e.g. an `enterprise.api_usage` table or a
   gateway-backed RPC) is later introduced, the `UsageSection` in
   `APIManagement.tsx` can be swapped from `PendingBlock` to a real query. No
   action needed now.

3. **Future enhancement (non-blocking): compliance report generation.**
   Compliance reports are READ from `ent_compliance_reports`; there is currently
   no client-side report *generation* flow (only an honest empty state +
   client-side PDF/print of an existing real report). If an automated compliance
   scoring pipeline (edge function writing to `enterprise.compliance_reports`)
   is desired, that would be a separate backend task.
