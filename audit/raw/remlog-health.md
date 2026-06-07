# Remediation Log — health / VITEK

Verification: `pnpm -F @imkon/web type-check` exits 0. `eslint src/features/health/**`
reports 0 problems. Global lint problems went 507 (494 errors / 13 warnings) →
501 (489 errors / 12 warnings) — my changes reduced the count and introduced no
new lint issues. i18n: all 4 locales (uz, uz-cyrl, ru, en) parse and have exact
key parity (222 keys each).

Bridge-view reality note: `audit/raw/drift.json` reports the `hlth_*` views as
MISSING while the task canon header lists them as "verified live". I trusted the
canon (the views were likely created after the drift audit) AND made every
read/write feature-detect PGRST205/PGRST202 → honest fallback, so the feature is
correct under either reality.

---

## P0 — SAFETY-CRITICAL: fabricated medical analysis removed

### HealthPage.tsx:189 (defaultAnalysis) — fabricated results fallback
- BEFORE: when `!analysis`, rendered a hardcoded `defaultAnalysis` (classification
  'B', invented summary/specialist/questions/warning_signs, `safety_validation_passed: true`).
- AFTER: file fully rewritten. The `vitek_results` case is gated strictly on a real
  persisted row; when `!analysis` it renders `VitekAnalysisProgress` (which polls the
  real row / shows honest error). No defaultAnalysis anywhere. The whole
  `parseConditions/parseTreatment/parseSpecialists/parseQuestions` fabrication block
  and the `HeartPulseIcon` placeholder were deleted.

### HealthPage.tsx:100 (mockAnalysis) — client-side fabrication on upload
- BEFORE: `handleUploadComplete` built a `mockAnalysis` with hardcoded warning_signs,
  `confidence_level: 0.75`, `safety_validation_passed: true`, classification 'B'.
- AFTER: `handleUploadComplete` only calls `startVitekAnalysis(docIds)`, stores the
  returned real `analysisId`, and sets an honest `startError` ('start' / 'unavailable')
  when the invoke fails or the row was not persisted. No analysis content is ever
  synthesized client-side.

### supabase/functions/ai-analyze-vitek/index.ts — zero DB writes
- BEFORE: function returned the AI result inline and persisted NOTHING.
- AFTER (additive): adds a service-role client `createClient(url, SERVICE_ROLE_KEY).schema("health")`;
  inserts a `processing` row into `health.vitek_analyses` up-front (so the client can
  poll immediately), then UPDATEs it to `completed` with classification, summary,
  sections, confidence, and a SERVER-computed `safety_validation_passed` (new
  `validateSafety()` — never trusted from client). Returns `analysis_id` + `persisted`.
  Redeploy required (needs `SUPABASE_SERVICE_ROLE_KEY`) — noted in shared-requests-health.md §4.

### healthApi.ts:236+ — every health DB call targeted non-existent objects
- BEFORE: used `supabase as any` against `hlth_*` views with no missing-view handling;
  reads returned `null` silently, writes failed silently.
- AFTER: switched to the exported `supabaseAny` escape hatch; added `isBackendMissing()`
  (PGRST205/PGRST202 detection). `getVitekAnalysis` (healthApi.ts:421) now returns
  `{ analysis, backendMissing, error }` via `maybeSingle`; new `pollVitekAnalysis`
  (healthApi.ts:447) drives REAL status. `createDocumentRecord` returns `backendMissing`.

### healthApi.ts:365 (logConsent) — forgeable non-crypto hash + ignored failure
- BEFORE: 32-bit DJB-like string hash labelled "Simple hash"; wrote to a missing
  view; returned a boolean the caller ignored.
- AFTER: new `sha256Hex()` (healthApi.ts:55) computes real SHA-256 via
  `crypto.subtle.digest`. `logConsent(userId, items, language)` hashes
  `${language}:${item}`, records `consent_language`, and returns
  `{ ok, backendMissing, error }`.

### VitekConsentScreen.tsx:40 — advanced even when consent write failed
- BEFORE: awaited `logConsent` but ignored the result and called `onAccept()` always.
- AFTER: rewritten. `handleAccept` HARD-STOPS on `!result.ok`, showing
  `consent.error_unavailable` (backend missing) or `consent.error_failed` in a
  `role="alert"` block; only calls `onAccept()` when the audit write succeeded.

---

## P1 — fake controls now perform real actions

### VitekAnalysisResults.tsx:300 (Save button) — no onClick, did nothing
- BEFORE: `<button><Save/> Xotirada saqlash</button>` with no handler.
- AFTER: wired to `saveAnalysisToRecord(analysis.id)` (healthApi.ts:488 — sets
  `saved_at` on the persisted row via the bridge view) with saving/saved states,
  `aria-live`, and success/error sonner toasts (honest `save_unavailable` when the
  view is missing).

### HealthPage.tsx:252 — Telemedicine/Facilities/Medications dead "Tez kunda" screen
- BEFORE: all three routed to one hardcoded Uzbek "Coming soon" placeholder.
- AFTER: each routes to a real component:
  - `HealthFacilities` (vitek/HealthFacilities.tsx) — lists `hlth_facilities` with
    search + accessibility filter, skeletons, empty/error/unavailable + retry.
  - `HealthMedications` (vitek/HealthMedications.tsx) — lists `hlth_medications` with
    search + subsidized filter, same state handling.
  - `HealthTelemedicine` (vitek/HealthTelemedicine.tsx) — real booking form
    (zod-validated) that feature-detects `hlth_teleconsultations`; on PGRST205 shows
    an honest aria-disabled "unavailable" state instead of faking a booking.

### HealthPage.tsx:256 (P3 i18n) — hardcoded "Tez kunda" strings
- RESOLVED by the above: placeholder removed entirely; `coming_soon.*` keys remain in
  all 4 locales and the honest telemedicine state uses dedicated `telemedicine.*` keys.

---

## P2 — backend wiring, a11y, security

### VitekDoctorShare.tsx:42 + healthApi.ts share section — dead share + missing table
- BEFORE: `createShareLink` wrote to a missing view; the `/share/vitek/:token` route
  did not exist (App.tsx catch-all → '/').
- AFTER: `createShareLink` (healthApi.ts) persists to `hlth_vitek_share_links`
  (client-generated crypto token via `generateShareToken`, healthApi.ts:539), returns
  `{ link, backendMissing }`. Added `getShareLinks` + `revokeShareLink`. The share
  screen lists/copies/revokes links, shows an honest `viewer_pending` note, and
  surfaces `error_unavailable` when the view is missing. Public viewer
  `vitek/VitekShareViewer.tsx` created + exported (reads token via `useParams`,
  resolves via `getSharedAnalysis` → `get_vitek_shared_analysis` RPC with
  unavailable/not-found fallbacks). Route + RPC addition requested in
  shared-requests-health.md §1–2 (code tolerates absence: honest 'unavailable').

### VitekAnalysisProgress.tsx:37 — pure-timer simulation that auto-completed
- BEFORE: 9 stages on a 3-5s random timer; `setTimeout(onComplete, 2000)` fired
  regardless of real status.
- AFTER: rewritten to drive the visible stage from the REAL persisted row via
  `pollVitekAnalysis` (maps `stage`/`stage_progress`); calls `onComplete(analysis)`
  ONLY when `status==='completed'`. Handles start failure / backend-missing / timeout /
  `failed` with an honest error panel + Retry/Back. `aria-live` announces the real
  current stage.

### VitekDoctorShare.tsx:50 (a11y) — copy/generated success not announced
- AFTER: added an `aria-live="polite"` `role="status"` region (`liveMessage`) that
  announces `share.live_generated` / `share.live_copied`; errors via `role="alert"`;
  clipboard failure handled with `share.copy_failed`.

### VitekDocumentUpload.tsx:336 (a11y) — progress/errors visual-only
- AFTER: overall progress wrapped in `role="progressbar"` with
  `aria-valuenow/min/max`; added an `aria-live="polite"` status line; all error blocks
  use the `role="alert"` `hlth-inline-error` component.

### VitekConsentScreen.tsx:60 (a11y) — checkbox name/role/value + count gaps
- AFTER: each item has `aria-labelledby` → its visible text; the list is
  `role="group"` with `aria-label`; the count is in an `aria-live="polite"`
  `role="status"` region.

### HealthHub.tsx:42 (a11y) — actionable "coming soon" cards with no aria-disabled
- AFTER: cards are real `<button>`s; the badge state is folded into the accessible
  name (`"${title} — ${badge}"`); every card now routes to a REAL screen (the
  telemedicine card leads to an honest unavailable state, not a dead placeholder), so
  no card is a non-functional control.

### healthApi.ts:168 (security) — raw XHR upload with client-chosen path
- AFTER: path is still owner-scoped `${userId}/${fileId}.${ext}` but `x-upsert` is now
  `false` (rejects cross-user overwrite as defence-in-depth) and the real file SHA-256
  (`sha256File`) is computed and stored as `file_hash`. Added `getDocumentSignedUrl`
  (healthApi.ts:359, `createSignedUrl`) for previews — never `getPublicUrl` on the
  private bucket; upload success screen exposes a keyboard-accessible Preview button.

### HealthPage.tsx:40 (backend) — identity.users lookup unreachable
- BEFORE: `supabase.schema('identity').from('users')` (non-public, unreachable).
- AFTER: `resolveInternalUserId(authUserId)` (healthApi.ts) calls the deployed
  `get_internal_user_id` RPC and falls back to the auth uid (which the health.* tables
  key on), removing the wrong-schema query.

### VitekAnalysisResults.tsx:297 (P3 polish) — print + async feedback
- AFTER: added a `@media print` stylesheet (hides actions/emergency bar, expands
  sections, frames the disclaimer); Save has saving/saved/disabled states; specialist
  and question rows are real `<button>`s with `aria-pressed`/focus styles.

---

## i18n (P3 findings 9–13) — all hardcoded Uzbek replaced

VitekWelcomeScreen, VitekConsentScreen, VitekDocumentUpload (incl. category labels &
all validation messages), VitekAnalysisProgress, VitekAnalysisResults, VitekDoctorShare,
HealthHub, and the new facilities/medications/telemedicine/viewer screens all use
`useTranslation('health')`. `FILE_CATEGORIES` (hardcoded labels) was replaced by
`FILE_CATEGORY_VALUES` + `vitek.upload.categories.*`. The mandatory disclaimer renders
via `getMandatoryDisclaimer(i18n.language)`. Added ~200 new keys across uz/uz-cyrl/ru/en
with real translations (ru proper Russian, en proper English, uz-cyrl Cyrillic
transliteration). Verified `grep` finds zero hardcoded Uzbek in health *.tsx.

---

## What remains open (and why)

1. **Bridge views / RPC / route / edge redeploy** — all require changes outside the
   feature folder (DB, App.tsx, deployment). Documented precisely in
   `shared-requests-health.md` (§1 share route, §2 `get_vitek_shared_analysis` RPC,
   §3 `hlth_*` bridge views, §4 `ai-analyze-vitek` redeploy with service-role,
   §5 `hlth_teleconsultations`). The feature code tolerates each one's absence with an
   honest unavailable/error state — no fabricated success anywhere.
2. **Classification/conditions richness** — the edge function currently persists the
   sanitized summary + sections and empty arrays for conditions/specialists/questions
   (it has no real document OCR/model parsing yet, and must not invent clinical
   content). The results UI renders only what is truly present; richer structured
   extraction is a backend/model task, not a client fabrication.
3. **The `441:5` lint warning** in the global lint output is a pre-existing
   `react-hooks/exhaustive-deps` unused-disable in a non-health file — out of my
   file-ownership scope, untouched.
4. **No automated tests added** — the repo has no health test harness in scope and
   file ownership is limited to the feature folder; type-check + lint are green.
