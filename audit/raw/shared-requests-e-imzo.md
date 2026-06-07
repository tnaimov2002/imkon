# Shared Requests — e-imzo feature

Changes OUTSIDE the e-imzo feature folder + its i18n namespace. The feature code
TOLERATES their absence gracefully (feature-detect + honest fallbacks) until the
owning team applies them. None of these are blockers for the page rendering, but
several are SECURITY-CRITICAL for production.

---

## 1. CRITICAL — RLS is DISABLED on doc_certificates and doc_user_forms

Verified live (2026-06-07) against project `dlvcdapagepotuzwhzzr`:

```
public.doc_certificates : rls_enabled = false, policy_count = 0
public.doc_user_forms   : rls_enabled = false, policy_count = 0
```

The task canon header asserts "all user-scoped RLS auth.uid()=user_id". This is
NOT the live reality. With RLS off, the anon/authenticated PostgREST roles can
read/write EVERY user's certificates and signed-document records — a severe
confidentiality + integrity hole on a legally-binding e-signature surface.

The e-imzo client now ALWAYS filters every query by `user_id` explicitly as
defence-in-depth (see `eimzoApi.ts` getCertificates / getSignedDocuments /
removeCertificate), and all writes set `user_id = auth uid`. But the client
filter is NOT a substitute for RLS — a crafted request bypasses it.

**Requested (migrations team — I must not touch supabase/migrations):**

```sql
alter table public.doc_certificates enable row level security;
alter table public.doc_user_forms   enable row level security;

create policy doc_certificates_owner on public.doc_certificates
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy doc_user_forms_owner on public.doc_user_forms
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

NOTE: the eimzo-sign edge function persists via the service-role key, which
bypasses RLS, so enabling RLS does NOT break server-side signing persistence.

---

## 2. Edge function deploy: `eimzo-sign` (NEW)

`supabase/functions/eimzo-sign/index.ts` is authored in this batch. It:
  - Verifies the caller JWT, validates a 64-char SHA-256 hex `documentHash`.
  - Calls the government E-IMZO service ONLY when `EIMZO_API_KEY` + `EIMZO_API_URL`
    are configured; relays a real PKCS#7 signature if and only if the service
    returns one. Otherwise returns `{ configured:false, status:
    'pending_accreditation' }` — NEVER a fabricated signature.
  - Persists the signing attempt/result onto the user's `doc_user_forms`
    (service-role): appends a `{ kind:'eimzo_signature', document_hash, status,
    ... }` entry into `attachments` (jsonb) and sets `submission_method='eimzo'`.
  - Writes a defensive `audit.log` row (service-role, schema-qualified) — try/catch,
    never blocks the response.

**ACTION REQUIRED: deploy `eimzo-sign`.** It needs (standard for edge functions):
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (already present).
  - OPTIONAL government integration secrets: `EIMZO_API_KEY`, `EIMZO_API_URL`.
    Until these are set, the function correctly reports `configured:false` and the
    UI shows an honest "pending government accreditation" state.

Set `verify_jwt = true` for this function (it reads the user from the bearer token).

---

## 3. Dedicated private storage bucket: `user-documents` (PREFERRED)

Documents to be signed are general-purpose, not medical/CV. There is no
general user-document bucket, so the feature currently uploads to the existing
owner-scoped `cv-files` bucket under `${user.id}/eimzo/<sha256>.<ext>` (the user
owns that prefix, so storage RLS already scopes it).

**Requested:** a dedicated PRIVATE bucket `user-documents` with owner-folder RLS
(`${auth.uid()}/...` for select/insert/update/delete), matching the cv-files
pattern. When it exists, change `EIMZO_BUCKET` in `eimzoApi.ts` to
`'user-documents'` (one-line change). Until then `cv-files` is used and works.

---

## 4. (Optional) Public cross-user hash verification RPC

`PublicVerification` resolves a SHA-256 hash against persisted signature records
via `doc_user_forms.attachments @> [{kind:'eimzo_signature',document_hash}]`.
With RLS enabled (request #1), this only matches the CURRENT user's records — a
truly PUBLIC verifier (anyone, unauthenticated, any signer) needs a
SECURITY DEFINER RPC granted to anon that exposes ONLY non-sensitive fields.

**Requested (to enable full public verification):**

```sql
create or replace function public.verify_eimzo_hash(p_hash text)
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_build_object(
       'state','found',
       'status', (att->>'status'),
       'signed_at', (att->>'requested_at'),
       'document_hash', p_hash)
     from public.doc_user_forms f,
          lateral jsonb_array_elements(f.attachments) att
     where att->>'kind' = 'eimzo_signature'
       and att->>'document_hash' = lower(p_hash)
     limit 1),
    jsonb_build_object('state','not_found','document_hash', lower(p_hash)));
$$;
grant execute on function public.verify_eimzo_hash(text) to anon, authenticated;
```

If/when deployed, switch `verifyByHash` in `eimzoApi.ts` to call this RPC instead
of the direct `.contains()` query (the function already feature-detects PGRST202
elsewhere; a small change). Until then verification works for the signed-in owner.

---

## 5. (Optional) Audit logging RPC reachable from the browser

`audit.log` is in the non-`public` schema and is therefore NOT reachable via
PostgREST `supabaseAny.from('log')`. The eimzo-sign edge function writes audit
rows server-side (service-role), which covers the signing path. If you want
client-side audit for non-edge actions (e.g. certificate add/remove), expose:

```sql
create or replace function public.log_audit_event(
  p_action text, p_resource_type text, p_resource_id uuid, p_changes jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into audit.log(user_id, action, resource_type, resource_id, changes)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, p_changes);
end; $$;
grant execute on function public.log_audit_event(text,text,uuid,jsonb) to authenticated;
```

The client can then call `supabaseAny.rpc('log_audit_event', {...})` with a
try/catch. Not wired yet (signing audit is already covered server-side).
