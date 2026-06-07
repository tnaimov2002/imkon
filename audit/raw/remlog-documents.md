# Remediation log — documents feature

Route: `/dashboard/documents` · P0 (identity/medical PII) · namespace `documents`

Live DB verified (project `dlvcdapagepotuzwhzzr`): all five `doc_*` tables exist in
the **public** schema and are reachable via supabase-js. `doc_templates` holds 6 real
seeded official Uzbek government form templates with `form_structure.fields[]` of
types text/textarea/select/number/date (+ optional pattern/required).

New files added to the feature folder (allowed):
- `documentsApi.ts` — typed service layer (templates, profile, forms, certs,
  analytics, upload, AI analyze, jsonb localization, dynamic zod builder).
- `FormField.tsx` — single dynamic, ARIA-correct field renderer.
- `ProfileDataForm.tsx` — editable reusable-profile form (upserts doc_user_profile_data).

---

## P0 findings

### FormFillFlow.tsx:7 — hardcoded real-person PII (passport/diagnosis/disability)
- Before: `AI_FIELDS` const shipped a fabricated person's full PII as static literals
  (name "Toshmatov Anvar Karimovich", passport "AB 1234567", VITEK "12/2023-456",
  group "II guruh", diagnosis "Eshitish buzilishi", phone, address) rendered as the
  current user's data.
- After: `AI_FIELDS` deleted entirely. `FormFillFlow.tsx` now loads prefill ONLY from
  `doc_user_profile_data` for the authenticated user via `fetchProfileData` +
  `buildPrefill` (documentsApi.ts:303 `fetchProfileData`, :340 `buildPrefill`).
  When no profile exists, fields render empty with an honest "no profile data" notice
  (FormFillFlow.tsx step `review`, key `fill.noProfile`). No PII literals remain in
  any source file.

### FormFillFlow.tsx:135 — fake "Ariza tayyor!" submit with no backend
- Before: step 5 success screen with three buttons (Onlayn yuborish / PDF / Email),
  none with onClick — reached a fabricated "submitted" state, persisted nothing.
- After: real submit path. `handleSubmit` (FormFillFlow.tsx) validates against the
  template's own field schema (`buildFormSchema`, documentsApi.ts:343) then calls
  `submitForm` (documentsApi.ts:455) which inserts a `doc_user_forms` row with
  `status='submitted'`, `submission_method` chosen from `template.submission_methods`,
  a crypto-random `submission_reference` (`generateReference`, documentsApi.ts:411 →
  `IMK-<hex>`), and `expected_response_by = now + processing_time_days`. Full toast
  lifecycle (loading→success/error). The "done" step renders ONLY the real persisted
  reference/method/expected-date and an honest disclaimer that direct government
  submission awaits accreditation (key `fill.doneDisclaimer`).

### FormFillFlow.tsx:61 — fake "AI analyzing…" theater
- Before: step 1 showed a cosmetic "AI profilingizni tahlil qilmoqda…" spinner that
  gated a hardcoded result; no AI/profile read occurred.
- After: removed. There is no fake analysis spinner. Prefill is real profile data
  with an honest summary "X of Y fields filled from your profile" (key
  `fill.prefillSummary`) and a clear note that "AI invents nothing — only data you
  saved is used" (key `fill.reviewHint`).

### FormFillFlow.tsx:113 — fake E-imzo signature step (non-interactive divs)
- Before: three signature-method rows were plain divs; advancing implied a valid
  signature was applied. No signing occurred.
- After: signing is delegated honestly to the dedicated E-imzo module. The documents
  step renders the required-documents checklist + an in-app `<Link to="/dashboard/e-imzo">`
  (FormFillFlow.tsx `documents` step, keys `fill.signNotice`/`fill.signLink`). No
  fabricated signature is rendered or persisted.

### FormFillFlow.tsx:78 — editable field rows not keyboard-operable
- Before: clickable divs with onClick=setEditingField, `editingField` set but never
  rendered an editor; not keyboard operable; low-confidence flagged by color+emoji.
- After: every field is a real labelled input via `FormField.tsx` (text/textarea/
  select/number/date), keyboard-operable with `aria-required`, `aria-invalid`,
  `aria-describedby`, inline `role="alert"` errors, and a non-color "Filled from
  profile" text tag. Correcting a value works by any input method.

### FormFillFlow.tsx:31 — stepper missing aria-current / aria-live
- Before: stepper was decorative divs; async panel had no live region.
- After: stepper is an `<ol>` with `aria-current="step"` on the active step and a
  visually-present `aria-live="polite"` "Step N of M: <name>" status line
  (FormFillFlow.tsx, key `fill.stepStatus`).

### MyForms.tsx:4 — fabricated application records & approval/rejection statuses
- Before: `FORMS` hardcoded 6 fake records with fake official refs
  (VTK-2026-0412 etc.) and statuses (approved/rejected); summary counters hardcoded.
- After: real list from `doc_user_forms` via `fetchUserForms` (documentsApi.ts:397),
  scoped to the authenticated user, ordered by created_at desc. Real dates, real
  `submission_reference`, real status + outcome_notes. Status filter chips
  (`aria-pressed`), keyboard-operable. Counters derived from real rows. Loading
  skeletons / error+retry / honest empty state. Template names resolved + localized.

### DigitalSignatures.tsx:34 — fabricated signature history + "blockchain" claim
- Before: hardcoded 3 "successfully E-signed" gov applications; security note claimed
  "blockchain orqali himoyalangan" (unverifiable).
- After: history is derived from REAL `doc_user_forms` whose attachments carry an
  explicit signature marker (`isFormSigned` + `fetchSignedForms`, documentsApi.ts:690).
  Empty when none — never fabricated. Removed the blockchain claim; security note now
  states only the truthful "encrypted channel, used only with your permission" (key
  `signatures.securityBody`).

### DigitalSignatures.tsx:26 — dead signature-management action buttons
- Before: "Imzo yaratish / Sozlash / Ulash" buttons mutated nothing.
- After: replaced the non-functional method cards with a single honest in-app `<Link>`
  to the real E-imzo module (`/dashboard/e-imzo`, keys `signatures.eimzoTitle/Desc`),
  where signing actually happens. No dead controls remain.

---

## P1 findings

### FormUploadAnalyze.tsx:16 — fake dropzone, hardcoded filename + analysis
- Before: dropzone only called setUploaded(true); no `<input type=file>`; displayed a
  hardcoded "ariza_vitek_2026.pdf · 245 KB" and hardcoded analysis rows.
- After: real `<input type="file">` (visually-hidden, label-linked) + drag/drop, type/
  size validation (`validateUploadFile`, documentsApi.ts:585 — PDF/Word/JPG/PNG, ≤10MB),
  real upload to the private `cv-files/${user.id}/documents/` bucket via
  `uploadDocument` (documentsApi.ts:608, signed-URL minted). The displayed name/size
  are the actual uploaded file's. Inserts a `doc_form_analytics` row
  (`recordFormAnalytics`, documentsApi.ts:563). Loading/error/empty states + toasts.

### FormUploadAnalyze.tsx:36/60 — fake AI analysis + dead post-analysis buttons
- Before: "AI tahlilni boshlash" set analyzed=true → hardcoded results; "AI bilan
  to'ldirish"/"Shablonga qo'shish" had no handlers.
- After: real AI via `analyzeDocument` (documentsApi.ts:648) →
  `functions.invoke('ai-chat', {context:'general'})`. Renders the genuine model
  response; when `ai-chat` reports `provider:'fallback'` or empty, shows an honest
  "AI service currently unavailable" panel with retry (keys `upload.aiUnavailable*`).
  No fabricated analysis. Dead buttons removed; re-analyze is a real action.

### CertificateLibrary.tsx:4/48 — mock certs, fake verified badges, dead actions
- Before: `CERTS` hardcoded 7 fake certificates (mostly verified=true); PDF/Ulashish/
  LinkedIn buttons had no handlers.
- After: real list from `doc_certificates` via `fetchCertificates` (documentsApi.ts:520),
  user-scoped. "Verified" badge renders ONLY when `verified === true`. Download uses a
  signed URL for the private `certificates` bucket (`getCertificateDownloadUrl`,
  documentsApi.ts:535) and only appears when `file_url` is present. Removed the
  unimplemented share/LinkedIn buttons (no fake controls). Loading/error/empty states.

### FormTemplateLibrary.tsx:5 — large hardcoded template catalog
- Before: `CATEGORIES` hardcoded 9 categories / 45+ templates with `official:true`.
- After: real `doc_templates` via `fetchTemplates` (documentsApi.ts:208, published-only),
  grouped by real `category`, localized name/purpose/agency via `localize`
  (documentsApi.ts:40, current language → uz fallback). Search across localized name/
  purpose/agency. Template rows are real `<button>`s (keyboard-operable). "✓ Official"
  shown only when `is_verified_official`. Loading skeletons / error+retry / empty /
  no-results states.

---

## P2 findings

### DocumentsLanding.tsx:18/57 — hardcoded stats + popular list
- Before: static "50+/80%+/10+/4" counters and a hardcoded most-used list.
- After: counters derived from real templates (`templates.length`, official count,
  distinct category count); popular list = first 4 real published templates as
  keyboard `<button>` rows. Languages stat kept at 4 (a real platform fact).

### DocumentsLanding.tsx:6 — role="banner" misuse
- Before: `<div className="doc-hero" role="banner">` nested a second banner landmark
  inside main content.
- After: replaced with `<section aria-labelledby="doc-hero-title">` and an `id` on the
  `<h1>` — no duplicate banner landmark.

### DocumentsLanding.tsx:63 / FormTemplateLibrary.tsx:104 / MyForms.tsx:46 — non-keyboard rows
- Before: clickable divs with tabIndex but no role/onKeyDown.
- After: all clickable rows are real `<button>`/`<li><button>` with visible
  focus-visible rings (documents.css `.doc-row-btn`, `:focus-visible` block).

### DocumentsPage.tsx:1 — no data layer anywhere
- Before: zero Supabase/useAuth/hooks/i18n usage across all 8 files.
- After: every screen uses `documentsApi` (real reads/writes), `useAuth` guards, and
  `useTranslation('documents')`. Standard loading/error/empty handling throughout.

---

## P3 — i18n sweep

### All 8 files:8 — 100% hardcoded Uzbek-Latin literals
- Before: no `useTranslation`/`t()` in any file.
- After: every user-facing string externalized to the `documents` namespace and
  rendered via `t()`. Filled all four locale files end-to-end (real translations for
  ru/en; Cyrillic transliteration for uz-cyrl), preserving the pre-existing skeleton
  keys (templates/myForms/upload/certificates/signatures/fillForm):
  - packages/i18n/src/locales/uz/documents.json
  - packages/i18n/src/locales/uz-cyrl/documents.json
  - packages/i18n/src/locales/ru/documents.json
  - packages/i18n/src/locales/en/documents.json
  (Namespace already registered in packages/i18n/src/index.ts — not modified.)

---

## Verification

- `pnpm -F @imkon/web type-check`: `src/features/documents/` has **0 errors** on
  every run (verified by `grep features/documents` returning empty). The command
  exits non-zero only due to errors in **other batches' files** that are being edited
  concurrently in this parallel run — the cross-feature error set fluctuated between
  runs (observed in education/AssessmentResults.tsx, education/CourseCatalog.tsx,
  education/InterestDiscoveryChat.tsx, education/EducationWelcomeScreen.tsx,
  employment/employmentApi.ts, employment/SkillsDiscoveryChat.tsx — all
  `exactOptionalPropertyTypes`/TFunction issues unrelated to documents and outside my
  file ownership). None are in documents; I cannot fix them without violating the
  file-ownership rule.
- `eslint src/features/documents/`: **0 errors** (baseline was 3:
  DigitalSignatures unused `Key`, FormFillFlow unused `editingField`,
  FormTemplateLibrary unused `i`). Net change for the feature: −3.

## Open items (not in my ownership)
1. Enable RLS + policies on all `doc_*` tables — see shared-requests-documents.md §1
   (CRITICAL; client scopes by user_id as defense-in-depth meanwhile).
2. Create a dedicated private `form-uploads` bucket and tighten `cv_upload_own`
   INSERT to own-folder — see shared-requests-documents.md §2 (code uses `cv-files`
   meanwhile; single-constant switch).
3. 5 pre-existing type errors in education/employment features (above) — owned by
   those batches.
