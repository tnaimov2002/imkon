# Remediation Log — predictive-health (P0 SAFETY-CRITICAL)

Route: `/dashboard/predictive-health` · i18n namespace: `predictive-health` (4 locales fully populated: uz default, uz-cyrl Cyrillic, ru + en real translations).
Project: `dlvcdapagepotuzwhzzr`.

Verified live DB before coding: all 7 `ph_*` public bridge views exist (security_invoker=true), every column matches migration 202604220000900, and `pg_relation_is_updatable=28` → INSERT/UPDATE/DELETE all supported. RLS `auth.uid()=user_id` on the underlying tables. Note: schema column is `recorded_at` (not `measured_at` as the brief said) — used the real column name.

## New files (additive, all inside feature folder)
- `types.ts` — row types for the 7 `ph_*` views + `PH_VIEWS` name map.
- `components.tsx` — `PhLoading` (Skeleton + role=status), `PhError` (role=alert + retry), `PhEmpty`, `PhAuthGate`, `PhMedicalDisclaimer` (localized disclaimer + `tel:103`).
- `useScreen.ts` — URL-as-state screen navigation via `useSearchParams` (`?view=`).

## Findings addressed (file:line before → after)

### P0 — SymptomChecker fabricated diagnoses (SymptomChecker.tsx:60 + :53)
Before: hardcoded result array — 45% "Stress bosh og'rig'i", 30% "Migren", 15% "Sinusit", 10% other — IGNORING the user's selected part/symptoms; "AI tahlilni boshlash" only flipped `setShowResult(true)`; no persistence, no AI, no auth.
After: full rewrite. Symptom intake form (body part + symptoms) → on submit, zod-validates and PERSISTS a real `ph_symptom_sessions` row (`user_id`, `body_part`, `selected_symptoms[]`, `severity_assessment='pending'`, `ai_results=null`) via `useSupabaseMutation`. NO probabilities, NO invented diagnosis. Honest "AI triage pending configuration" state (role="status") + emphatic medical disclaimer + `tel:103`. Awaited mutation → success/error `toast` only after it resolves. `useAuth` gate. aria-pressed on every toggle; result region `aria-live="polite"` with focus moved to the result heading.

### P0 — HealthRiskScore invented disease-risk bars (HealthRiskScore.tsx:4)
Before: hardcoded `RISK_CATEGORIES` (Diabet 35%, Onkologik 30%, Yurak 15%, ...) + static 22/100 overall, presented as AI-computed risk; identical for every user.
After: renders ONLY from the latest real `ph_risk_assessments` row (`useUserData`, order by `assessed_at` desc, limit 1). Overall score, per-category scores (from `category_scores` jsonb), and recommendations all come from the row. Honest "no assessments yet" empty state when none. Loading/error+retry/auth states. Accessible score ring (role="img" + aria-label, conic gradient aria-hidden) and per-category bars (role="img" + label). See shared-requests #2 for the server-side producer.

### P1 — HealthDashboard hardcoded vitals + score + chart (HealthDashboard.tsx:4,13,27)
Before: hardcoded `VITALS`, `WEEKLY_HEART`, 78/100 score.
After: loads `ph_vital_records` via `useUserData` (order by `recorded_at` desc). Latest-per-type grid; weekly heart-rate chart derived from real heart_rate rows (role="img" + aria-label + visually-hidden `<table>` alternative). Add-reading `Dialog` (react-hook-form-style controlled + zod: vital_type/value/unit/secondary/recorded_at; BP systolic+diastolic) → real INSERT, refetch, toast. Loading/error+retry/empty/auth states. Removed the invented health-score ring entirely (no real source).

### P1 — MedicationManager mock list + dead "Qabul qildim" (MedicationManager.tsx:4,37,46)
Before: hardcoded `MEDICATIONS`/`REMINDERS`; "Qabul qildim" and "Qo'shish" had no handlers.
After: `ph_medications` + `ph_medication_log` via `useUserData`. Add/edit medication `Dialog` (zod) → real INSERT/UPDATE. Discontinue → confirmation `Dialog` → UPDATE `is_active=false`. "Qabul qildim" → OPTIMISTIC add to taken-set + INSERT `ph_medication_log` (`status='taken'`, `taken_at=now`); ROLLBACK the optimistic set + error toast on failure. Adherence summary computed from the real 24h log (role="status" aria-live, role="img" bar). aria-pressed on taken button; aria-labels on icon buttons. Loading/error+retry/empty/auth states.

### P1 — WearableSync mock devices + dead "Yangi qurilma qo'shish" (WearableSync.tsx:4,44)
Before: hardcoded `DEVICES` with fake battery/last-sync; pair button had no handler.
After: `ph_wearable_devices` via `useUserData`. Pair `Dialog` (zod: device_name/device_type/brand) → real INSERT with HONEST `connection_status='pending'`, `battery_level=null`, `last_sync_at=null`. UI shows "sync integration pending" text — NEVER fabricated live data. Remove device → confirmation `Dialog` → DELETE. Status as translated text Badge (not color/emoji only). Compatibility list kept as informational reference (localized). Loading/error+retry/empty/auth states. See shared-requests #3.

### P1 — AppointmentScheduler dead "Yozilish" + mock data (AppointmentScheduler.tsx:58,4)
Before: hardcoded `UPCOMING`/`DOCTORS`; "Yozilish" had no handler.
After: `ph_appointments` via `useUserData` (order by `appointment_date` asc). Book `Dialog` (zod: doctor_name/specialty/appointment_date/location/notes) → real INSERT (`status='pending'`). Cancel → confirmation `Dialog` → UPDATE `status='cancelled'`. Upcoming list filters future/non-cancelled rows. Status as translated text Badge. aria-label cancel buttons. Loading/error+retry/empty/auth states. Provider directory replaced with a localized specialties hint (no providers table — shared-requests #4).

### P2 — Landing quick-status hardcoded vitals (PredictiveHealthLanding.tsx:52)
Before: hardcoded tiles (Yurak 72 bpm, Bosim 120/80, ...).
After: `QuickStatus` loads latest real `ph_vital_records` per type via `useUserData` (only when signed in); genuine empty state ("no readings yet"); loading/error+retry. All strings localized.

### P2 — Screen state not in URL (PredictiveHealthPage.tsx:13)
Before: `useState<Screen>('landing')` — not linkable, back-button broken.
After: `useScreen()` stores the active screen in the `?view=` search param. Deep links + back button work. Voice commands and all 7 screens preserved (additive).

### P2 — Unlabeled charts / score rings (HealthDashboard.tsx:59 old; HealthRiskScore.tsx:24 old)
After: heart chart wrapped in role="img" + aria-label + visually-hidden data table; score ring + category bars carry role="img" + descriptive aria-label; decorative gradient layers aria-hidden.

### P2 — Color/emoji-only status (HealthDashboard.tsx:33,50 old; HealthRiskScore.tsx:46 old; WearableSync devices)
After: every status/trend now shown as TRANSLATED TEXT (statusConnected/Pending/Disconnected, levelLow/Moderate/High, appt statuses) inside Badges, not color/emoji alone. Risk level text accompanies every score.

### P2 — aria-pressed / aria-live missing (SymptomChecker.tsx:36 old)
After: body-part + symptom toggles have `aria-pressed`; "Qabul qildim" has `aria-pressed`; saved/result regions use `aria-live` + focus management.

### P2 — No prefers-reduced-motion (predictive-health.css:26 old)
After: added `@media (prefers-reduced-motion: reduce)` block disabling transitions/transforms on `.ph-card`, `.ph-btn`, `.ph-chart-bar`, `.ph-toggle`, `.ph-icon-btn`, `.ph-tel-link`.

### P3 — No :focus-visible styling (predictive-health.css:26 old)
After: high-contrast `:focus-visible` outline + ring on `.ph-card`, `.ph-btn`, `.ph-back`, `.ph-toggle`, `.ph-icon-btn`, `.ph-tel-link`. New `.ph-toggle`/`.ph-icon-btn` classes enforce 44px touch targets.

### P3 — No i18n / single-language Uzbek (PredictiveHealthLanding.tsx:8 + whole feature)
After: every user-facing string moved to the `predictive-health` namespace and rendered via `useTranslation`. All 4 locales populated with REAL translations (ru/en proper, uz-cyrl Cyrillic transliteration). Medical disclaimers translated in all 4. Validated: all 4 files parse, 16 matching top-level keys, nested catalogue present.

## Verification
- `pnpm -F @imkon/web type-check`: 0 errors in predictive-health (grep confirms none). NOTE: the overall type-check still exits non-zero ONLY due to pre-existing errors in the separately-owned `health` feature (`src/features/health/**` — HealthFacilities/HealthMedications missing modules, VitekDoctorShare/VitekDocumentUpload signature drift). These are not my files and predate/parallel this work.
- `pnpm -F @imkon/web lint`: 0 problems in predictive-health (`grep -c predictive-health` = 0). Total 518 problems (505 errors) are all pre-existing in other features; I introduced 0 (the 4 `no-undef` I briefly added by using `React.FormEvent` were fixed by importing `type FormEvent`).

## Open / not done (and why)
- Real AI symptom triage, risk-score producer, wearable live sync, provider directory: require server-side model/edge-function/SDK + credentials. Coded the feature to persist real user data and show honest pending/empty states meanwhile. Logged in shared-requests-predictive-health.md (#1–#4). Do NOT deploy noted there.
- Overall repo type-check exit 0 is blocked by the `health` feature owner's in-progress files, outside my ownership.
