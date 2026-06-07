# Remediation log — data-portability

Route: `/dashboard/data-portability`. P0 GDPR / Uzbek-data-law "Data Rights" surface.
Before: single file `DataPortabilityPage.tsx`, `dataLayer:"mock"`, every control fake.
After: real Supabase wiring across 6 sections + a service layer + an edge function +
4 filled i18n locales, WCAG 2.2 AAA landmarks/aria, loading/error/empty states.

## Files created
- `apps/web/src/features/data-portability/lib/dataPortabilityApi.ts` — service layer
  (zod schemas + all read/write functions, honest error/backend-missing signals).
- `apps/web/src/features/data-portability/components/categoryMeta.ts` — shared icon map.
- `apps/web/src/features/data-portability/components/InventorySection.tsx`
- `apps/web/src/features/data-portability/components/ExportSection.tsx`
- `apps/web/src/features/data-portability/components/RestrictionsSection.tsx`
- `apps/web/src/features/data-portability/components/DeletionSection.tsx`
- `apps/web/src/features/data-portability/components/ImportSection.tsx`
- `supabase/functions/data-export/index.ts` — service-role export assembler.
- i18n: `packages/i18n/src/locales/{en,ru,uz,uz-cyrl}/data-portability.json`
  (skeletons `{}` → fully populated; namespace already registered in extraNamespaces.ts).

## Files rewritten
- `apps/web/src/features/data-portability/DataPortabilityPage.tsx` — now a thin
  orchestrator: `<main>`/`<section>` landmarks, real `useAuth` guard, composes the
  6 real sections, rights cards anchor-scroll / route to real targets.

## Findings → fixes

### F1 (P0, line 16) — DATA_CATEGORIES fabricated inventory (fake counts/sizes)
Before: hardcoded `count:12 / 156KB / 450 / 67 …` rendered as the user's actual PII inventory.
After: `InventorySection.tsx` calls `fetchInventoryCounts(userId)` →
`dataPortabilityApi.ts` runs `{count:'exact', head:true}` aggregates per category on
live user-scoped tables (user_profiles[id], doc_user_forms, doc_certificates,
mh_mood_entries, mh_assessments, ph_vital_records, emergency_contacts+plans,
notifications, export_requests). Real numbers; null→honest "unavailable" badge
(distinct from 0); fabricated byte sizes removed entirely. Loading skeleton +
error+retry + genuine empty states.
`InventorySection.tsx:35-55` (load), `dataPortabilityApi.ts:120-160` (counts).

### F2 (P0, line 41) — MOCK_EXPORTS fake prior exports
Before: hardcoded array of fake "ready"/"downloaded" exports with invented expiry.
After: `ExportSection.tsx` `loadHistory()` reads real `export_requests` rows
(`fetchExportRequests`, `dataPortabilityApi.ts:175`). Real status badges from the
persisted row; empty/error/loading states. No fabricated history.

### F3 (P0, line 185) — Export wizard fakes success (no mutation/invoke/storage)
Before: step 1→2→3 only `setStep`; step 3 showed "Export request sent" with
invented "~12 MB / ~5 min / 7 days".
After: `handleSubmit` → `createExportRequest` (`dataPortabilityApi.ts:205`) inserts a
REAL `export_requests` row (zod-validated scope+format, useAuth-scoped/RLS) then
`supabase.functions.invoke('data-export', { request_id })`. Client polls the row
(`fetchExportRequestById`, 3s × ≤20) and renders the REAL status: processing /
ready / failed. `aria-live="polite"` on the result. Invented size/time/expiry
removed; expiry shown only from the persisted `expires_at`. Edge function
(`supabase/functions/data-export/index.ts`) assembles data server-side, uploads
to `cv-files/${uid}/exports/`, sets status `ready`+file_url+expires_at(+7d), and
writes honest `failed`+error_detail when service-role/upload is unavailable.

### F4 (P0, line 416) — Download button had no handler
Before: ready-export Download rendered an icon, did nothing.
After: `handleDownload` (`ExportSection.tsx`) calls `getExportSignedUrl(file_url)`
(`dataPortabilityApi.ts:265`, `createSignedUrl` on the private bucket — never
getPublicUrl) and opens the signed URL; honest `downloadError` toast if the
artifact is missing/expired. Wired in both the wizard result and the history list.

### F5 (P0, line 291) — "Start deletion" no handler, no confirmation, no backend
Before: destructive erasure button (incl. full-account) did nothing, no dialog.
After: `DeletionSection.tsx` → scope select (category/account) + optional reason
→ `openConfirm` opens a focus-trapped `Dialog` requiring a typed confirmation
(localized "DELETE"/"O'CHIRISH"/"ЎЧИРИШ"/"УДАЛИТЬ"; submit disabled until exact
match) → `createDeletionRequest` (`dataPortabilityApi.ts:330`) inserts a real
`deletion_requests` row (scope, data_categories, reason; confirm_by=+7d shown
honestly as cooling-off). No client-side data deletion — the record IS the action.
Real pending-request state with a working Cancel (`cancelDeletionRequest` →
status='cancelled'). Loading/error/success toasts.

### F6 (P0, line 336) — Processing-restriction toggles persisted nothing; bad defaults
Before: toggles flipped local state only; lost on reload; defaults
`marketing:true, data_sharing:true` (opt-out).
After: `RestrictionsSection.tsx` hydrates from `get_my_accessibility_prefs()`
(`loadRestrictions`, `dataPortabilityApi.ts:430`) reading `prefs.privacy_restrictions`,
and persists via `save_my_accessibility_prefs` with a read-modify-write merge so
other a11y prefs survive (`saveRestrictions`, `:455`). ALL sensitive categories
default OFF (opt-in) — `DEFAULT_RESTRICTIONS`. role="switch" + aria-checked +
accessible name conveying Restricted/Allowed (no color-only). Save button gated on
dirty; saving/saved/error feedback.

### F7 (P1, line 382) — Import buttons dead facade
Before: 4 upload buttons, no input, no logic.
After: `ImportSection.tsx` — single real `<input type="file" accept=json>` →
`parseImportFile` (`dataPortabilityApi.ts:560`) reads the file, validates the
IMKON export envelope with zod, rejects non-IMKON/oversized/non-JSON files with
honest localized errors. Valid files show a preview of importable profile fields
→ `applyImportedProfile` (`:600`) upserts to `user_profiles` (id=auth uid). Nothing
is written until the user confirms Apply. The export envelope from the edge fn
includes a flat `profile` block so export→import round-trips.

### F8 (P1, line 445) — Rights cards static; "rectification" advertised with no impl
Before: 4 non-interactive cards; "Right to rectification" had no section anywhere.
After: `DataPortabilityPage.tsx` rights cards are now actionable: View/Export/Delete
anchor-scroll (`href="#dp-…"` + `scroll-mt-20` targets) to their functional
sections; Rectify is a real `<Link to="/dashboard/profile">` (route verified in
App.tsx:189). A dedicated rectification card explains the path and links in-app.

### F9 (P1, line 429) — useTranslation imported, t() never called; no data hooks
Before: `const { t }` unused; no useAuth/Supabase anywhere; dataLayer mock end-to-end.
After: every section uses `useTranslation('data-portability')` for all strings and
real hooks (`useAuth` guard on the page; service-layer Supabase calls). Loading/
error/empty handled on every fetch.

### F10 (P3, line 17) — pervasive hardcoded Uzbek strings
Before: every label/description/legal paragraph hardcoded Uzbek-Latin.
After: all user-facing strings moved to the 4 locale files and rendered via t().
en/ru fully translated; uz = Latin; uz-cyrl = Cyrillic transliteration of uz.

### F11 (P2, line 56) — no landmarks; <h2> not associated; emoji read raw
Before: flat `<div>`, headings not tied to regions, emoji as plain text.
After: `<main aria-labelledby>` + per-section `<section aria-labelledby={headingId}>`
with `useId()` heading ids. Emoji removed in favor of lucide icons rendered
`aria-hidden="true"`; semantics carried by the i18n label text.

### F12 (P2, line 100) — accordion missing aria-expanded/aria-controls
Before: category toggle had no expanded/controls semantics; panel not a region.
After: `InventorySection.tsx` toggle has `aria-expanded` + `aria-controls`; the
detail panel has a stable id, `role="region"`, `aria-label`, and `hidden` when closed.

### F13 (P2, line 159) — export step indicator color-only, no aria-current
Before: numbered circles signaled state by bg color only.
After: `ExportSection.tsx` step indicator is an `<ol>` with `aria-current="step"`
on the active step plus sr-only step names ("Scope/Format/Result"); list has an
accessible "Step N of 3" label.

### F14 (P2, line 291) — destructive deletion had no confirmation / feedback
Before: would fire on a single click; no loading/error/success.
After: covered by F5 — typed-confirmation focus-trapped Dialog (the shared
`Dialog` restores focus on close), submit disabled until the exact word matches,
loading/success/error toasts, and a real Cancel for pending requests.

## Reduced-motion
Spinners use `animate-spin motion-reduce:animate-none`; the global a11y
`reduce_motion` pref also zeroes transition/animation durations via CSS vars.

## Verification
- `pnpm -F @imkon/web type-check`: ZERO errors in any data-portability file
  (verified by filtering tsc output for `data-portability` → "NO data-portability
  errors"). NOTE: the overall command currently exits non-zero ONLY due to
  pre-existing/in-flight errors in OTHER agents' folders (`src/features/documents/*`,
  `src/features/employment/*`) — none in files this task owns.
- `pnpm -F @imkon/web exec eslint "src/features/data-portability/**/*"`: clean
  (0 errors, 0 warnings) after fixing one introduced `no-undef` (replaced
  `React.ChangeEvent` with an imported `type ChangeEvent`).
- All 4 locale JSON files parse (ConvertFrom-Json OK).

## Open items (see shared-requests-data-portability.md)
1. Deploy `data-export` edge function (+ service-role env) for live exports. Until
   then the UI honestly shows "export pending / failedServiceUnconfigured".
2. Optional dedicated private `exports` bucket (currently falls back to `cv-files`).
3. Verify own-folder signed-URL SELECT policy covers `${uid}/exports/`.
4. Optional cron to expire stale exports and to process `deletion_requests` after
   the cooling-off window (operator-side; client deliberately never deletes data).
- Deno not installed locally, so the edge function is type-checked at deploy time;
  it mirrors the established `analyze-recovery` / `ai-analyze-vitek` structure.
