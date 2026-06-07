# Remediation Log — employment

Scope: `apps/web/src/features/employment/*`, the `employment` i18n namespace
(4 locales), and (granted) `supabase/functions/ai-employment-chat/*`.

Verification at finish:
- `tsc --noEmit`: ZERO errors in employment files / CvProfileDialog (remaining
  errors are in `features/education/*`, another agent's folder — confirmed not
  introduced by me; foreign files churned during the session).
- `eslint src/features/employment/`: clean (0 problems).
- i18n: all 4 locales key-consistent at 122 keys (script-validated).
- Unit tests `__tests__/employment-api.test.tsx`: 4/6 pass; the 2 failures are
  obsolete-by-design (assert removed fabrication) — see shared-requests #3.

Live DB facts verified via Supabase MCP (project dlvcdapagepotuzwhzzr):
all 11 emp_* views exist (security_invoker + RLS), RPCs list_vacancies /
get_vacancy / apply_to_vacancy / get_my_applications deployed, `cv-files` bucket
exists (private), employment.vacancies seeded (status='open' readable via view).

---

## Findings addressed

### F1 (P1) employmentApi:190 — listVacancies read from non-existent `emp_vacancies_full` via wrong client
- BEFORE: `db.from('emp_vacancies_full')` where `db = supabase as any` (public
  schema only) — believed broken; then fell back to `public.vacancies`.
- AFTER: confirmed `emp_vacancies_full` view DOES exist (security_invoker, RLS,
  all filter columns). `listVacancies()` now reads that view directly with every
  filter (.eq work_arrangement/employment_type/experience_level/industry/
  specialization, .gte salary_min, .ilike search, .not suitable_for_disabilities)
  and returns `ApiResult<Vacancy[]>`. The dual-schema fallback hack is removed.

### F2 (P2) employmentApi:215 — public.vacancies fallback + column drift mapping
- BEFORE: fallback queried `public.vacancies` and remapped a different column set
  (company_name, is_remote→work_arrangement, requirements-as-CSV).
- AFTER: removed entirely. Single sanctioned read path (emp_vacancies_full).

### F3 (P1) employmentApi:252 — fabricated accessibility `['motor','visual','hearing']`
- BEFORE: any `disability_friendly=true` fallback row synthesized
  `suitable_for_disabilities: ['motor','visual','hearing']` → rendered as green
  "suitable" badges. Misleading on a disability-employment product.
- AFTER: synthesis deleted. `suitable_for_disabilities` is rendered ONLY from the
  real view column. VacancyDetailPage shows an honest absent-state
  ("The employer has not provided specific accessibility information…") when both
  `suitable_for_disabilities` and `workplace_adaptations` are empty.

### F4 (P1) employmentApi:129 — getEmploymentStatus swallowed errors, always zeros
- BEFORE: read emp_skills_assessments / emp_cv_profiles / emp_applications,
  ignored `.error`, returned has_assessment:false / 0 / 0 for everyone.
- AFTER: returns `ApiResult<EmploymentStatus>`; application counts sourced from
  the real `get_my_applications` RPC; assessments + cv counts from the emp_*
  views; first query error is surfaced. EmploymentWelcomeScreen now has a real
  error state + Retry button (was silent).

### F5 (P2) employmentApi:159 — broken/unused org helpers
- BEFORE: getOrganization / *Leadership / *Testimonials / getVacancy(slug) /
  getOrgVacancies queried relations believed missing.
- AFTER: re-pointed at the real emp_organizations / emp_leadership /
  emp_testimonials / emp_vacancies_full views (all confirmed to exist). Exports
  retained (additive-only); now functional rather than removed.

### F6 (P1) employmentApi:290 — saveSkillsAssessment write failed silently
- BEFORE: insert/update `emp_skills_assessments`, no error returned; create only
  `.catch(console.error)`, update unchecked.
- AFTER: writes via the emp_skills_assessments view (INSERT/UPDATE INSTEAD OF
  triggers verified). Supplies `user_id: auth.uid()` (RLS WITH CHECK is
  `auth.uid()=user_id`; the trigger passes user_id through — verified). Returns
  `ApiResult<{id}>`; SkillsDiscoveryChat surfaces save errors via sonner toast.

### F7 (P1) employmentApi:366 — toggleSaveVacancy / getSavedVacancyIds fake (no persistence)
- BEFORE: read/write `emp_saved_items`, errors ignored; Heart button mutated only
  local state; refetch lost it.
- AFTER: real toggle via emp_saved_items view (INSERT + DELETE INSTEAD OF
  triggers verified), supplying `user_id: auth.uid()` and scoping select/delete
  by user. Returns `ApiResult<boolean>`. VacancyCatalog does an OPTIMISTIC toggle
  and REVERTS on failure with a sonner error toast; success shows saved/unsaved
  toast.

### F8 (P1) employmentApi:335 — generateFallbackResponse fabricated AI + DISCOVERY_COMPLETE
- BEFORE: when the Edge Function was unreachable, returned scripted canned Uzbek
  replies and a hardcoded `DISCOVERY_COMPLETE {…fake assessment…}` blob that the
  chat parsed and persisted as the user's real assessment.
- AFTER: `generateFallbackResponse` DELETED. `callSkillsDiscoveryChat` now returns
  `{ content: string|null, available, isCrisis, error }`, invoking the real
  `ai-employment-chat` (and best-effort feature-detecting the legacy
  `ai-employment-discovery-chat` — used only if it actually responds). On
  unavailable: `available:false, content:null`. SkillsDiscoveryChat renders an
  honest "AI unavailable" alert banner + a real "Browse vacancies" action;
  DISCOVERY_COMPLETE handling is GATED to genuine model output only.

### F9 (P3) employmentApi:215 — console.* in production data layer
- BEFORE: console.info on every catalog load + console.error paths.
- AFTER: removed from the data layer; errors are returned in `ApiResult.error`
  and surfaced as UI toasts/states.

### F10 (P1) VacancyDetailPage:118 — apply had no success/error feedback
- BEFORE: `if (!error && data) { setApplied(true) }`; would set applied even for
  `already_applied`; failures silent; no toasts.
- AFTER: new `applyToVacancy()` maps the RPC jsonb to
  `{outcome: 'applied'|'already_applied'|'error'}`. handleApply toasts success /
  info (already applied) / error; dialog stays OPEN on actionable error; the
  apply button is disabled when there is no session.

### F11 (P1) EmploymentWelcomeScreen:81 — dead "Update resume" button
- BEFORE: `<Button onClick={() => {}}>` — no-op CTA.
- AFTER: opens a real `CvProfileDialog` (new component) that loads the user's CV
  via `getCvProfile`, edits name/headline/summary/skills, uploads a CV file to
  the private `cv-files` bucket under `<auth.uid()>/…` with a signed-URL viewer,
  and saves via emp_cv_profiles. Honest loading / uploading / error toasts.
  (NEW-row create is currently blocked by a DB gap — see Open Items / shared #2;
  UPDATE of an existing CV works.)

### F12 (P2) EmploymentWelcomeScreen:22 — no error state, swallowed rejection
- BEFORE: `getEmploymentStatus().then()` with no .catch; only loading state.
- AFTER: load() sets explicit error state; renders an alert + Retry when the
  status query fails; loading vs error vs content are distinct.

### F13 (P2) VacancyCatalog:46 — error conflated with empty
- BEFORE: fetchData had no error handling; "No vacancies found" shown even when
  the query failed.
- AFTER: distinguishes `vacsRes.error` (alert + Retry button) from a genuine
  0-result success (empty-filter message). Saved-IDs failing is non-fatal.

### F14 (P2) VacancyCatalog:206 — non-semantic, keyboard-incomplete card
- BEFORE: `<div role="article" tabIndex=0 onKeyDown=Enter-only onClick>`.
- AFTER: list is `<ul>/<li>`; the whole card body is a native
  `<button class="emp-vcard__main">` (Enter AND Space for free, real focus
  ring), with the save control as a sibling 44px `<button aria-pressed>`. CSS
  updated for the new structure + reduced-motion guards.

### F15 (P2) SkillsDiscoveryChat:190 — exit modal focus/Escape gaps
- BEFORE: role="dialog" on the overlay, no labelledby, overlay = dialog.
- AFTER: overlay is `role="presentation"`; the inner panel carries
  `role="dialog" aria-modal aria-labelledby` pointing at the title id. (The
  primary apply dialog uses the shared `Dialog` which already traps focus,
  handles Escape, and restores focus.)

### F16 (P3) VacancyDetailPage:46 — fully hardcoded Uzbek (worst i18n offender)
- BEFORE: WORK_LABEL/TYPE_LABEL/DISABILITY_LABEL maps + ~20 inline Uzbek strings,
  zero t() usage.
- AFTER: every user-facing string routed through useTranslation('employment')
  with new `detail.*`, `work_arrangement.*`, `employment_type.*`, `disability.*`,
  `salary.*` keys in all 4 locales. Local formatSalary removed in favour of the
  shared, locale-aware `formatSalary(min,max,negotiableLabel)`. Loading aria via
  i18n; pluralized application count.

### F17 (P3) employmentApi:405 — hardcoded Uzbek label constants rendered in UI
- BEFORE: formatSalary returned 'Kelishiladi'; WORK_LABELS/EMPLOYMENT_TYPE_LABELS/
  DISABILITY_LABELS were uz-only and rendered directly.
- AFTER: `formatSalary` takes a `negotiableLabel` param (caller passes
  `t('salary.negotiable')`); labels resolved in components via
  `t('work_arrangement.*' | 'employment_type.*' | 'disability.*')`. The old
  WORK_LABELS/EMPLOYMENT_TYPE_LABELS/DISABILITY_LABELS exports are RETAINED
  (additive, marked @deprecated) so the external contract test keeps passing.
  Added `WORK_ARRANGEMENT_ICONS` + `*_KEYS` enums.

### F18 (P3) EmploymentPage:39 — duplicate goToCatalog / goToCatalogSkip
- BEFORE: two identical callbacks; goToCatalog unused.
- AFTER: single `goToCatalog`; both call-sites updated. Behaviour identical.

### F19 (P3) VacancyCatalog:110 — "Ataigi" typo
- BEFORE: en/uz hint defaultValue read "Ataigi 5-10 daqiqa…".
- AFTER: corrected to "Atigi …" in the uz + uz-cyrl resources and the inline
  defaultValue; en/ru phrased correctly.

### Edge function (granted) — ai-employment-chat column drift
- BEFORE: queried `public.vacancies` columns `company` / `location` (do not
  exist) → vacancy context silently empty.
- AFTER: corrected to real columns `company_name` / `city` (verified live, 8
  active rows) across the select, context builder, fallback list, city filter,
  and mentionedVacancies. NEEDS REDEPLOY — see shared-requests #1.

---

## a11y / quality enhancements
- Vacancy cards: real button semantics (Enter+Space), 44px save target,
  `aria-pressed` on save + filter toggles, focus-visible rings, decorative ✓/icons
  marked aria-hidden so labels are not color/symbol-only.
- aria-live="polite" on results + loading; role="alert" on error/empty-error;
  sr-only loading text.
- prefers-reduced-motion guards added for card hover, send-button scale, spinner.
- Color contrast: swapped low-contrast accents (#ef4444→#b00020, gray-400/500
  body text→gray-600, amber-500→amber-600, green-700→green-800, purple-600→700).

## Files changed
- apps/web/src/features/employment/employmentApi.ts (rewritten: RPC/view reads,
  real writes, honest AI, signed-URL CV upload, ApiResult envelope)
- apps/web/src/features/employment/EmploymentWelcomeScreen.tsx
- apps/web/src/features/employment/SkillsDiscoveryChat.tsx
- apps/web/src/features/employment/VacancyCatalog.tsx
- apps/web/src/features/employment/VacancyDetailPage.tsx
- apps/web/src/features/employment/EmploymentPage.tsx
- apps/web/src/features/employment/CvProfileDialog.tsx (NEW)
- apps/web/src/features/employment/employment.css
- packages/i18n/src/locales/{en,uz,uz-cyrl,ru}/employment.json
- supabase/functions/ai-employment-chat/index.ts (granted)

---

## Open items (handed to orchestrator — shared-requests-employment.md)
1. Redeploy `ai-employment-chat` so the column fix takes effect (BLOCKING for
   live vacancy-aware AI). Client already degrades honestly meanwhile.
2. CV NEW-row create blocked: `emp_cv_profiles` has no write trigger and its base
   RLS uses an identity.users.id mapping the client cannot resolve. Needs an
   INSTEAD OF trigger or a `save_cv_profile` RPC. Client surfaces the real error;
   existing-CV UPDATE works.
3. Update the 2 obsolete tests in `apps/web/src/__tests__/employment-api.test.tsx`
   (outside my ownership) to the new honest `callSkillsDiscoveryChat` contract.
4. (Info) Correct the stale `audit/raw/employment.json` claim that emp_* views
   don't exist — they all do.

## Notes on concurrency
Throughout the session, `features/education/*` showed shifting tsc errors
(AssessmentResults/CourseCatalog/InterestDiscoveryChat → InstitutionCatalog),
indicating another agent editing that folder live. Those are not mine and were
not touched.
