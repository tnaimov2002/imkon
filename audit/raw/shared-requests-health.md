# Shared Requests — health / VITEK feature

These changes are OUTSIDE the health feature folder + its i18n namespace, so they
must be applied by the owning team. The health feature code has been written to
TOLERATE their absence gracefully (honest errors / fallbacks) until then.

---

## 1. Public route for the VITEK doctor-share viewer (App.tsx)

The share flow generates a URL `${origin}/share/vitek/:token`. There is currently
no such route — `App.tsx` line 240 catch-all `<Route path="*" element={<Navigate to="/" replace />} />`
swallows it.

**Requested addition** (PUBLIC, must NOT be inside the authenticated `DashboardLayout`
`<Route>` block — a doctor without an IMKON account must reach it):

```tsx
// near the other lazy imports
const VitekShareViewer = lazy(() =>
  import('@/features/health/vitek/VitekShareViewer').then(m => ({ default: m.VitekShareViewer })));

// BEFORE the catch-all <Route path="*" ...>, as a top-level (unauthenticated) route:
<Route path="/share/vitek/:token" element={<VitekShareViewer />} />
```

The component `apps/web/src/features/health/vitek/VitekShareViewer.tsx` is already
written and exported in this feature folder. It reads the token from the URL via
`useParams`, validates it server-side, and renders the analysis read-only.

Until this route exists, the generated link is a dead route. The share screen still
persists the link and copies it; we surface an honest note that the viewer route is
pending if a feature-detect fails.

---

## 2. Server-side token resolution for the public viewer (RPC) — PREFERRED

The public viewer must read a VITEK analysis by share token WITHOUT the doctor being
authenticated, and WITHOUT exposing the whole `health.vitek_analyses`/`health.vitek_share_links`
tables. Anon RLS cannot safely do this via a plain view.

**Requested RPC** (SECURITY DEFINER, hardened `search_path=""`, granted to `anon`):

```sql
create or replace function public.get_vitek_shared_analysis(p_token text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_link health.vitek_share_links%rowtype;
  v_analysis jsonb;
begin
  select * into v_link from health.vitek_share_links
   where share_token = p_token and revoked = false and expires_at > now();
  if not found then
    return jsonb_build_object('error', 'not_found_or_expired');
  end if;
  select to_jsonb(a) into v_analysis from health.vitek_analyses a where a.id = v_link.analysis_id;
  return jsonb_build_object('analysis', v_analysis, 'expires_at', v_link.expires_at);
end; $$;

grant execute on function public.get_vitek_shared_analysis(text) to anon, authenticated;
```

The viewer calls `supabaseAny.rpc('get_vitek_shared_analysis', { p_token })` and falls
back to an honest "viewer unavailable" state if the RPC is missing (PGRST202).

---

## 3. Public bridge views for the `health.*` schema (PostgREST reachability)

`audit/raw/drift.json` reports `hlth_medical_documents`, `hlth_vitek_analyses`,
`hlth_vitek_share_links`, `hlth_consent_audit` as MISSING, while the task canon header
lists them as "verified live". The feature code uses these names via `supabaseAny.from(...)`
and feature-detects `PGRST205` (table/view not found) → honest fallback.

If they are NOT actually deployed, please create them as `security_invoker`, RLS-scoped
bridge views over the `health.*` tables (same pattern as the existing mh_*/ph_* bridge
views), exposing at minimum these columns used by the client:

- **hlth_medical_documents**: id, user_id, document_type, file_url, file_hash, file_name,
  file_size, file_type, category, upload_status, analysis_id, uploaded_at
  (INSERT must be allowed for `auth.uid() = user_id`).
- **hlth_vitek_analyses**: id, user_id, document_id, status, stage, stage_progress,
  classification, summary, identified_conditions, treatment_pathway,
  specialist_recommendations, questions_for_doctor, warning_signs, confidence_level,
  safety_validation_passed, ai_models_used, processing_started_at,
  processing_completed_at, created_at (SELECT for owner; INSERT/UPDATE done by edge fn
  service-role — see §4).
- **hlth_vitek_share_links**: id, user_id, analysis_id, share_token, expires_at,
  recipient_email, recipient_name, revoked, created_at (INSERT/SELECT/UPDATE for owner).
  `share_token` should default to a server-generated random token; if it does not, the
  client supplies a crypto-random token (it already does as a fallback).
- **hlth_consent_audit**: user_id, action, consent_items (text[] or jsonb), consent_hashes
  (text[]), consent_language (text), user_agent (text), created_at (INSERT for owner).
  NOTE: client now sends SHA-256 hex hashes (crypto.subtle) + the resolved-language
  consent text.
- **hlth_facilities** (read-only, 6 rows expected): id, name, type, address, city, lat,
  lng, phone, is_accessible, services (any subset that exists is fine — client renders
  defensively).
- **hlth_medications** (read-only, 8 rows expected): id, name, generic_name, category,
  is_subsidized, subsidy_percent, description (client renders defensively).

---

## 4. Edge function redeploy: `ai-analyze-vitek` (persists results)

`supabase/functions/ai-analyze-vitek/index.ts` has been extended ADDITIVELY to:
- Insert a `processing` row into `health.vitek_analyses` (service-role client) keyed to
  the authenticated user BEFORE calling the model, returning `analysis_id` immediately.
- After the model + safety sanitization, UPDATE that row to `completed` (or `failed`)
  with the real classification, summary, sections, confidence and a server-computed
  `safety_validation_passed`.
- It still returns the inline `analysis` for backward-compat, plus the real
  `analysis_id`.

**ACTION REQUIRED: redeploy `ai-analyze-vitek`.** It needs the `SUPABASE_SERVICE_ROLE_KEY`
env var (standard for edge functions). The client now POSTs `{ document_ids }` and then
polls `hlth_vitek_analyses` by the returned id for real status — it no longer fabricates
analysis content. If `health.vitek_analyses` is in a non-`public` schema, the service-role
insert inside the function targets `health.vitek_analyses` directly (service role bypasses
PostgREST schema exposure since it uses the same client but the function references the
schema-qualified table name through the JS client's `.schema('health')` selector).

> If `.schema('health')` is not reachable even with service role, please instead expose
> the table to the function or add a SECURITY DEFINER RPC `public.upsert_vitek_analysis(...)`
> and we will switch the function to call it. Noted as a contingency.

---

## 5. (Optional) Telemedicine bridge view `hlth_teleconsultations`

No bridge view exists for `health.telemedicine_consultations`. The Telemedicine card
currently renders an HONEST "unavailable" state (aria-disabled + explanation) and the
booking action is feature-detected: it attempts `supabaseAny.from('hlth_teleconsultations').insert(...)`
and on `PGRST205` shows the honest unavailable message.

**Requested (to enable booking):** a `security_invoker`, RLS-scoped bridge view
`public.hlth_teleconsultations` over `health.telemedicine_consultations` allowing
owner INSERT/SELECT with columns: id, user_id, facility_id (nullable), preferred_at,
reason, status, created_at.
