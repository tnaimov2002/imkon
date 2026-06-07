# Shared Requests — recovery feature

These items are OUTSIDE the recovery feature folder's ownership (edge function
deployment, secrets, storage config). The recovery client code tolerates their
absence gracefully (honest pending/error states), but the following must be
actioned centrally for the flow to run end-to-end.

## 1. Deploy the `analyze-recovery` edge function (REQUIRED)

- New function written at: `supabase/functions/analyze-recovery/index.ts`
- Style modeled on `supabase/functions/ai-analyze-vitek/index.ts` (CORS, Grok +
  Anthropic fallback, output sanitization for dosages / forbidden terms).
- Behavior:
  - Verifies the caller (anon-key client + their JWT → `auth.uid()`) owns the
    `recovery.analyses` row passed as `analysis_id`.
  - Uses the SERVICE ROLE key to drive the row: `pending → processing →
    completed | failed`, writing structured JSONB columns
    (`classification`, `identified_conditions`, `treatment_plan`, etc.).
  - On no model configured / model error / invalid output, writes
    `status = 'failed'` with an honest `error_message`
    (`model_unavailable` | `invalid_model_output` | `internal_error` | `timeout`
    handled client-side). It NEVER fabricates a completed clinical assessment.
- Deploy command (run centrally — I did NOT deploy):

  ```
  supabase functions deploy analyze-recovery --project-ref dlvcdapagepotuzwhzzr
  ```

- Required function secrets (at least one model key, else the function honestly
  reports `model_unavailable`):
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`
    (standard auto-injected runtime vars).
  - `GROK_API_KEY` and/or `ANTHROPIC_API_KEY` (optional; without them the
    analysis fails honestly rather than fabricating results).

  The client invokes it via `supabase.functions.invoke('analyze-recovery', { body: { analysis_id } })`
  in `recoveryApi.startAnalysis()` and AWAITS the result — invoke failures are
  surfaced to the user (toast + processing-screen error state with retry), never
  fire-and-forget.

## 2. Confirm the `recovery.analyses` status vocabulary (INFO / verify)

The client polls `get_analysis_status` and branches on
`status ∈ { pending, processing, completed, failed }`. The deployed
`start_recovery_analysis` inserts `'pending'`; the edge function transitions to
`'processing'` then a terminal state. No DB change requested — just confirming
the worker (edge function) is the only writer of `processing/completed/failed`.

## 3. Storage bucket `medical-documents` (already correct — no change needed)

Verified live: bucket is PRIVATE, 10 MB limit, allowed mimes
`application/pdf, image/png, image/jpeg`. RLS requires the first path segment to
equal `auth.uid()`. The client now:
- uploads under `${auth.uid}/recovery/${category}/...` (satisfies the policy),
- persists the storage PATH (not a public URL) and resolves short-lived signed
  URLs on demand,
- aligned its client-side validation to the bucket's real mimes/size (was
  20 MB + DOCX/HEIC/WebP, which would have failed at the bucket).

No central action required unless additional mime types (DOCX/HEIC/WebP) are
desired — if so, update `storage.buckets.allowed_mime_types` for
`medical-documents` and re-add them to `ALLOWED_TYPES` in
`RecoveryDocumentUpload.tsx` + the `upload_formats` i18n strings.

## 4. (Optional) `/recovery/shared/:token` public viewer route

`DoctorShareDialog` generates links of the form
`${origin}/recovery/shared/${token}`. A public (unauthenticated) route + RPC to
resolve a share token into a read-only analysis view is NOT in scope for this
feature folder and does not yet exist. The dialog functions correctly
(create/copy/revoke against real RPCs); the generated URL will 404 until such a
route is added. Requesting: a public route + a `get_shared_analysis(p_token)`
RPC (token lookup in `recovery.doctor_share_links`, expiry/revoked checks). The
client tolerates its absence (links are still created/managed honestly).
