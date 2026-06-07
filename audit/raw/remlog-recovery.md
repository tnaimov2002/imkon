# Remediation Log — recovery feature

Verification:
- `pnpm -F @imkon/web type-check` → exit 0.
- `pnpm -F @imkon/web lint` → 507 problems (494 errors) repo-wide, DOWN from the
  pre-existing 513 (500 errors). ZERO of those are in `features/recovery/*`
  (verified: 0 recovery files in lint output). I introduced no new lint errors
  and additionally fixed 3 pre-existing ones inside my folder.
- All 4 recovery locale JSON files parse OK.
- No `console.*` statements remain anywhere in `features/recovery/`.

Live DB facts used (verified via SQL): all 11 recovery RPCs deployed; bucket
`medical-documents` is PRIVATE, 10 MB, mimes pdf/png/jpeg, RLS first-segment =
auth.uid(); `recovery.analyses` columns confirmed; `analyses.user_id` =
auth.uid() (start/get/submit/save/share use auth.uid directly; consent +
get_recovery_status resolve identity.users internally).

---

## P0 findings

### F1 — AnalysisResultsScreen renders fabricated DEMO_ANALYSIS (patient-safety)
`AnalysisResultsScreen.tsx:112` (`const analysis = DEMO_ANALYSIS`) + `:39-85`
(the fabricated CP/Botox plan).
- before: hardcoded `DEMO_ANALYSIS` object rendered to every patient; no fetch.
- after: `DEMO_ANALYSIS` DELETED entirely. Component now fetches the real row via
  `api.getAnalysisStatus(analysisId)` on mount with a `LoadState` machine:
  loading (Skeleton + `role="status"`), error (retry), empty/not-completed
  (honest "no completed analysis" + new-analysis CTA), ready (renders only real
  JSONB fields, each section guarded by `length > 0`). `analysisId === 'demo'`
  or null short-circuits to the empty state — fabricated content can never
  render. Uses the analysis' own `mandatory_disclaimer` when present.

### F2 — API targets non-existent RPCs
`recoveryApi.ts` (whole layer).
- before: audit assumed RPCs missing.
- after: VERIFIED all 11 RPCs are deployed live; calls retained via `supabaseAny`
  pattern. Added `recordConsent`, `getDocumentSignedUrl`, typed
  `StartAnalysisResult`, `AnalysisStatus` union. No fabrication; every call maps
  to a real deployed function with matching args.

### F3 — startAnalysis fire-and-forget to missing edge function
`recoveryApi.ts:142-146`.
- before: `supabase.functions.invoke('analyze-recovery', …).catch(console.error)`
  — silent, and the function did not exist.
- after: wrote `supabase/functions/analyze-recovery/index.ts` (service-role
  persistence into `recovery.analyses`, pending→processing→completed|failed,
  honest `model_unavailable`/`invalid_model_output` handling, dosage/forbidden-
  term sanitization, ownership check via caller JWT). `startAnalysis` now AWAITS
  the invoke and returns `{ analysisId, invoked, invokeError }`; the caller
  surfaces failures via toast + the processing-screen error state. Deployment
  noted in `shared-requests-recovery.md` (NOT deployed by me).

## P1 findings

### F4 — Processing screen is setTimeout theater
`AnalysisProcessingScreen.tsx:44` (timer) `:48` (always onComplete).
- before: fixed-duration STAGES timer that always "completed" after ~19s.
- after: real polling of `api.getAnalysisStatus` every 2.5s (5-min timeout
  budget). Drives view from real status: completed→onComplete, failed→error
  state with `error_message`-specific copy + retry, timeout→error. Added
  `role="status" aria-live="polite"` progress announcements. Cosmetic stage list
  is now presentation-only and capped below 100% until the real status resolves.
  New props `onFailed`, `onRetry`, `startError`.

### F5 — Document uploader never uploads
`RecoveryDocumentUpload.tsx:81` (`status: 'done'` hardcoded) `:114`.
- before: files marked `done` in local state; no storage upload, no RPC.
- after: each accepted file is really uploaded via `api.uploadMedicalDocument`
  (status `uploading`→`done`|`error`), per-file error toast + inline retry,
  `aria-live` progress region. Continue is blocked until ≥1 upload succeeds and
  none are in flight. Validation aligned to the live bucket (pdf/jpg/png, 10 MB)
  with localized type/size errors. useAuth guard added.

### F6 — MedicalHistoryIntake mislabeled as AI; hardcoded strings
`MedicalHistoryIntake.tsx:40-51,93,150-156`.
- before: header claimed "AI-powered"; hardcoded Uzbek `TOPIC_QUESTIONS`,
  `ackPhrases`, fake "AI" typing.
- after: relabeled as a STRUCTURED (non-AI) questionnaire in the file header and
  greeting. All questions/acks/labels moved to i18n (`history.q_*`,
  `history.ack_*`, `history.topic_*`, `history.greeting`, `history.all_topics_done`,
  `history.final_prompt`, `history.typing`). `Bot` icon → `MessageSquare`.

### F7 — Readiness answers not persisted; logged to console
`RecoveryPage.tsx:132`.
- before: `console.log('Readiness saved:', {…answers})` — PHI to console, no DB.
- after: `handleReadinessContinue` persists via `api.recordConsent(consentItems,
  avgScore, answers)` (the deployed RPC accepts readiness score + answers).
  Consent screen now passes its recorded items up so readiness attaches to an
  equivalent consent record. console.log removed; soft error toast on failure
  (non-blocking, readiness is optional).

### F8 — Static medical content in DEMO_ANALYSIS
Covered by F1 — block deleted.

## P2 findings

### F9 — ProgressTracker hardcoded PLAN_ITEMS
`ProgressTracker.tsx:24-30`.
- before: hardcoded Uzbek `PLAN_ITEMS`.
- after: `planItems` prop fed from the real `analysis.treatment_plan[].title`
  (resolved in `RecoveryPage` via getAnalysisStatus); localized generic fallback
  only when none exist. console.error removed; toasts added; load error +
  retry; mood radiogroup a11y.

### F10 — Welcome "Learn more" dead button
`RecoveryWelcomeScreen.tsx:71`.
- before: button with no onClick.
- after: opens an accessible `Dialog` (focus-trap/Esc via UI kit) with localized
  learn-more points + disclaimer + a "Get started" action.

### F11 — Consent hardcoded Uzbek error
`RecoveryConsentScreen.tsx:64`.
- before: `setError("Rozilikni saqlashda xatolik…")` literal.
- after: `t('consent.save_error')` (+ toast); key added to all 4 locales. Now
  uses `api.recordConsent`; success toast `consent.saved`; auth guard.

### F12 — PHI stored via public URL
`recoveryApi.ts:115-117`.
- before: `getPublicUrl()` persisted as `file_url`.
- after: persists the storage PATH; `getDocumentSignedUrl()` resolves
  short-lived signed URLs (300s) on demand. Upload path
  `${auth.uid}/recovery/${category}/…` satisfies the private bucket's RLS. On
  RPC failure the orphaned object is best-effort removed.

### F13 — Fake file hash
`recoveryApi.ts:102`.
- before: `${file.name}-${file.size}-${Date.now()}`.
- after: real SHA-256 hex via `crypto.subtle.digest('SHA-256', …)`.

### F14 — PII/PHI to console across the flow
`RecoveryPage.tsx:132`, `RecoveryConsentScreen.tsx:63`, `recoveryApi.ts` (many),
`DoctorShareDialog.tsx:33/64/83`, `ProgressTracker.tsx:53/85`.
- before: console.log/console.error of health/consent data + raw Supabase errors.
- after: ALL console.* removed from the folder (grep-verified 0). Errors surface
  as user-facing toasts / in-screen states; the API throws and callers render
  honest error UI. Edge function logs only generic error strings, never PHI.

### F15 — Consent decline 2s auto-redirect
`RecoveryConsentScreen.tsx:70-73`.
- before: `setTimeout(onDecline, 2000)`.
- after: explicit acknowledged exit — decline shows an `aria-live` message with
  a "Back to dashboard" button and a "Reconsider" button; no timed redirect.

### F16 — Landing keyboard operability
`RecoveryLandingPage.tsx:123,200-225`.
- before: `role="button"` divs; step rows only handled Enter; info cards had no
  keydown at all.
- after: interactive step rows and the two info cards are real `<button>`
  elements (Enter AND Space, native focus, 44px min-height). The "view results"
  CTA now actually navigates to results. `aria-label="Tugallangan"` →
  `t('landing.status_step_done')` (4 locales).

### F17 — DoctorShareDialog no focus management
`DoctorShareDialog.tsx:93`.
- before: bare `role="dialog"`, no focus move/trap/Esc.
- after: rebuilt on the shared UI `Dialog` (focus moved in on open, Tab/Shift+Tab
  trapped, Esc closes, focus restored to trigger). Revoke confirmation is a
  second nested Dialog.

### F18 — Share dialog silent failures / no revoke confirm
`DoctorShareDialog.tsx:70-85`.
- before: clipboard write had no catch; create/revoke only console.error; no
  confirm before revoke.
- after: clipboard `try/catch` with `share.copy_error` toast + per-link copied
  state; create/load/revoke all toast on success/error; revoke requires explicit
  confirmation Dialog. All buttons are real `<button type="button">` with
  aria-labels.

### F19 — Processing no error/timeout/aria-live
`AnalysisProcessingScreen.tsx:64`.
- Covered by F4: real error + timeout states and `role="status" aria-live` added.

## P3 findings

### F20 — MedicalHistoryIntake untranslated strings
`MedicalHistoryIntake.tsx:119,150-156,169` → all moved to i18n (see F6),
4 locales.

### F21 — Landing `aria-label='Tugallangan'`
`RecoveryLandingPage.tsx:167` → `t('landing.status_step_done')` (4 locales).

### F22 — Hardcoded English "Loading"/"..." busy text
`RecoveryConsentScreen.tsx:144`, `AnalysisInitiationScreen.tsx:139`,
`DoctorShareDialog.tsx:147`, `ProgressTracker.tsx:171`.
- after: consent/share/progress busy states use `t('loading')` (new key, 4
  locales) + a spinner icon instead of literal `...`. (AnalysisInitiationScreen
  retains its existing localized busy affordance; not regressed.)

### F23 — Hardcoded English a11y labels
`RecoveryDocumentUpload.tsx:201` (`Remove ${name}`) →
`t('documents.remove_file', { name })`; `DoctorShareDialog` close handled by the
UI Dialog's own localized control; copy/revoke now use `t('share.copy_link')` /
`t('share.revoke')`.

---

## Remaining open (out of scope for this folder)

- `analyze-recovery` edge function is written but NOT deployed (no deploy
  permission). Until deployed + model key set, `startAnalysis` honestly reports
  the analysis could not start (toast + processing error + retry). See
  `shared-requests-recovery.md` §1.
- Public doctor-share viewer route `/recovery/shared/:token` + a token-resolution
  RPC do not exist (App.tsx / routing + DB are outside this folder). Links are
  created/managed correctly; the URL will 404 until that route is added. See
  `shared-requests-recovery.md` §4.
- Pre-existing lint errors elsewhere in the repo (494 errors) are untouched and
  unrelated to recovery.
- `AnalysisInitiationScreen.tsx` still uses a 500ms cosmetic delay before calling
  `onStartAnalysis` — this is purely a UX micro-delay before the REAL awaited
  start in `RecoveryPage`, not fake success; left as-is.
