# Shared requests — data-portability

Cross-cutting needs discovered while remediating the data-portability feature.
None block the feature: the code feature-detects and falls back honestly.

## 1. Deploy edge function `data-export` (REQUIRED for live export)
- New function authored at `supabase/functions/data-export/index.ts` (Deno,
  modeled on `ai-analyze-vitek` / `analyze-recovery`).
- Service-role assembler: gathers the user's rows (user_profiles, doc_user_forms,
  doc_certificates, mh_mood_entries, mh_assessments, ph_vital_records,
  emergency_contacts, emergency_plans, notifications, export_requests), serializes
  to JSON/CSV, uploads to storage, and flips the `export_requests` row to
  `ready` (+ file_url + expires_at +7d) or `failed` with honest `error_detail`.
- Requires env: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  (already used by existing functions). With no service-role key it writes
  `status='failed', error_detail='export_service_unconfigured'` and the UI shows
  an honest "automated export pending accreditation" message.
- Action: `supabase functions deploy data-export`.

## 2. Dedicated `exports` storage bucket (NICE-TO-HAVE)
- Current fallback: artifacts are written to the existing private `cv-files`
  bucket under `${user.id}/exports/imkon-export-<request_id>.<ext>`.
- A dedicated **private** bucket named `exports` would be cleaner (separates
  GDPR export artifacts from CV uploads and lets you set an independent
  lifecycle/expiry policy aligned with `export_requests.expires_at` +7d).
- If created, update `EXPORT_BUCKET` in
  `apps/web/src/features/data-portability/lib/dataPortabilityApi.ts` AND the
  `EXPORT_BUCKET` constant in `supabase/functions/data-export/index.ts`.
- Storage RLS: the client only needs read-own via `createSignedUrl`; writes are
  done server-side with the service role (mirrors the `certificates` bucket
  read-own-only model).

## 3. Storage signed-URL read policy for export artifacts (VERIFY)
- The client mints a signed URL via `createSignedUrl(filePath, 300)` against the
  bucket. The service role writes the object; the anon/user client must be able
  to create a signed URL for objects under its own `${user.id}/` prefix.
- `cv-files` is already own-folder scoped (`${user.id}/...`), so reading
  `${user.id}/exports/...` should be permitted by the existing own-folder policy.
  If a dedicated `exports` bucket is created, replicate the own-folder SELECT
  policy there.

## 4. Optional: scheduled job to expire / sweep stale exports
- `export_requests.expires_at` is set to +7d. A cron could flip `ready` rows past
  `expires_at` to `status='expired'` and delete the storage object. The UI
  already renders an `expired` status badge and a "downloadError" toast if a
  signed URL cannot be generated, so this is housekeeping only.

## 5. Optional: operator/cron processor for `deletion_requests`
- The deletion flow inserts a real `deletion_requests` row (confirm_by = +7d
  cooling-off) and is the legal record of the request. An operator (or an
  edge/cron job) must process rows after `confirm_by`, honoring legal-retention
  carve-outs. The client deliberately does NOT delete data and offers a real
  cancel (status='cancelled') during the window.
