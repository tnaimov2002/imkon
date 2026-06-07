# Remediation log — business-portal

Route: `/dashboard/business-portal` · Namespace: `business-portal` · 8 files
DB (verified live): `biz_companies`, `biz_vacancies`, `biz_applications`,
`biz_audit_results`, `biz_tax_calculations`, `biz_training_enrollments`,
`biz_training_courses` (all PUBLIC schema, reachable via supabase-js).

Before: every one of the 8 screens rendered hardcoded inline arrays with **zero**
Supabase wiring — no file imported useSupabase*, supabase, useAuth, useTranslation
or react-router. After: a real service layer + hooks + URL routing + i18n (4 locales)
+ WCAG-AAA states, with honest empty/pending/error handling and no fabricated data.

## New files
- `businessApi.ts` — typed service layer (company load-or-create, vacancies,
  dashboard metrics, audit scoring + persist, tax compute + persist, training
  courses/enrollments, certification derivation, AI inclusive-language check).
  All inserts set `id = crypto.randomUUID()` + `created_at` (live columns have no
  defaults) and are zod-validated at the boundary.
- `useCompany.ts` — loads the owner's single `biz_companies` row; exposes
  `needsOnboarding`, `create`, `save`, `refetch`.
- `useScreen.ts` — URL-as-state sub-screen navigation via `?view=` search param.
- `components.tsx` — shared BackButton, LoadingState, ErrorState, EmptyState,
  AccessibilityCheckbox (real native checkbox), CompanyOnboarding form, StatTile.

## Findings addressed (before → after)

### VacancyPosting.tsx
- **P1 fake-control (submit has no onClick):** before — `📤 Vakansiya joylash`
  button did nothing. After — `<form onSubmit>` validates with `vacancyFormSchema`
  (zod) and calls `createVacancy()` → real `biz_vacancies` insert, with
  loading/disabled state and sonner success/error toasts.
- **P1 fake-control (uncontrolled inputs):** before — 4 inputs with no value/onChange/
  name. After — controlled fields bound to state via the UI-kit `Input`/`Textarea`
  (label associations + aria-invalid/aria-describedby built in), zod-validated, with
  per-field error messages.
- **P1 fake-control (inert checkbox divs):** before — accommodation "checkboxes" were
  plain `<div>` squares, no input/checked/keyboard. After — real
  `<input type="checkbox">` + `<label htmlFor>` (`AccessibilityCheckbox`), bound to
  form state, persisted to `biz_vacancies.accommodations` (+ derived `remote_work` /
  `flexible_hours` booleans), 44px targets, focus ring.
- **P2 fake-control (vaporware AI promise):** before — banner claimed AI checks
  inclusive language but no code existed. After — "Tilni tekshirish" button calls the
  deployed `ai-chat` fn (`context: 'employment'`) via `checkInclusiveLanguage()`;
  real feedback rendered in an aria-live region; honest "AI unavailable" fallback when
  `provider === 'fallback'` or error (posting still works).
- **P2 a11y (labels not associated):** fixed by UI-kit `Input`/`Textarea` (htmlFor+id,
  aria-required via `required`, aria-describedby for errors).

### BusinessLanding.tsx
- **P1 mock-data (fake live stat counters):** before — `500+ candidates` etc. shown as
  live metrics. After — removed the fabricated "500+ candidate base"; kept only legal
  constants (3% quota, 50% relief, 4 cert levels) under a "Legal facts" heading with a
  note clarifying they are policy constants, not live platform data.
- **P2 mock-data (decorative pricing):** before — pricing tiers implied selectability.
  After — tiers driven from i18n and explicitly labelled "informational only, checkout
  not wired yet" (no fake checkout).
- **P2 a11y (`role="banner"` misuse):** before — in-page hero `<div role="banner">`.
  After — replaced with `<section aria-labelledby>` + real `<h1 id>`; all sections use
  semantic landmarks + labelled headings.
- **P3 i18n / P3 inline-styles:** all strings moved to `t()` (4 locales); repeated
  inline styles extracted to `biz-*` CSS classes/tokens.

### BusinessDashboard.tsx
- **P1 mock-data (hardcoded KPIs):** before — `12 / 156 / 8 / 78%` fixed for everyone.
  After — `fetchDashboardMetrics()` computes active vacancies, total + accepted
  applications (live count over the company's vacancies), and inclusivity score
  (avg of real `ai_inclusivity_score`), scoped to the authenticated owner's company.
  Inclusivity shows `—` + honest note until any vacancy is AI-scored.
- **P1 mock-data (fake vacancy list):** before — hardcoded job rows. After — real
  `biz_vacancies` rows with honest empty state ("post your first vacancy") + CTA.
- **P2 mock-data (fabricated tax figure):** before — `4,500,000 UZS · 3 nogiron xodim`
  hardcoded. After — reads the latest real `biz_tax_calculations` row; when none
  exists shows an honest "not calculated yet" + link to the calculator.

### WorkplaceAudit.tsx
- **P1 mock-data (entirely fabricated 78/100 audit):** before — overall + per-category
  scores and checklist all hardcoded; no way to run an audit. After — a real 13-question
  self-assessment (yes/partial/no radio groups), client-side scoring
  (`computeAuditScores`: yes=100/partial=50/no=0 averaged per category + overall),
  persisted to `biz_audit_results` (findings jsonb carries per-category breakdown +
  answers) and the company's `audit_score` bumped. Stored result is rendered with an
  honest methodology note ("self-assessment, not an official inspection") and an honest
  "no audit yet" empty state. Live preview score in an aria-live region.

### EmployeeTraining.tsx
- **P1 mock-data (fully mocked courses + progress):** before — 8 hardcoded courses with
  fake enrollment/completion %. After — courses loaded from `biz_training_courses`
  (currently 0 rows → honest "no courses yet" empty state; seed SQL drafted), summary
  tiles computed from real `biz_training_enrollments`, and a real Enroll action
  (`enrollInCourse` → insert) with optimistic list update + toasts. Already-enrolled
  rows show an "Enrolled" badge.

### TaxBenefits.tsx
- **P1 mock-data ("calculator" with no compute):** before — 54,000,000 UZS + multi-year
  forecast hardcoded, zero inputs. After — real inputs (PWD count, avg annual salary,
  adjustable relief rate), pure `computeTax()` (relief = rate × wage bill) + transparent
  3-year linear projection, persisted to `biz_tax_calculations`, with formula
  assumptions cited in the UI ("estimate, not tax advice").
- **P2 security (named-person PII):** before — `Rustamov A. · II guruh · Maosh 6,000,000`
  etc. After — **all fabricated named-person + disability-group + salary records
  removed**. Persistence stores only aggregates (`count`, `avg_annual_salary`) — never
  names tied to disability/salary.

### CertificationProgram.tsx
- **P2 mock-data (hardcoded "Bronze" for everyone):** before — fixed certification
  status, no lookup, no action. After — `deriveCertification()` computes the tier from
  REAL signals (latest audit score + completed enrollments + PWD employee count) with
  transparent thresholds; honest "not yet assessed" when no audit exists, plus CTAs to
  the audit/training screens to advance. Tier ladder shows requirements per level.

### BusinessPortalPage.tsx
- **P2 state-feedback (local useState navigation):** before — `useState` screen switch;
  no URL state, deep-link/back/refresh reset to landing. After — `useScreen()` drives
  the active sub-screen from the `?view=` search param (react-router) — shareable,
  back/forward + refresh safe, matching the codebase URL-as-state convention.

### Cross-cutting (P2 a11y / P3)
- Loading skeletons, error-retry, and empty states added to every async surface, with
  `role="status"`/`aria-live="polite"` (and `role="alert"` on errors).
- Removed the erroneous `role="banner"`; semantic sections + labelled headings throughout.
- WCAG 2.2 AAA: 44px targets, visible focus rings, label/legend associations, radio
  groups with `aria-labelledby`, no color-only signalling (text + value alongside color),
  `prefers-reduced-motion` disables transitions/pulse.
- Full i18n across `uz`, `uz-cyrl`, `ru`, `en` (real translations; uz-cyrl = Cyrillic of
  uz). Inline styles consolidated into `biz-*` classes / CSS custom properties.

## Honesty / no-fabrication guarantees
- No fabricated metrics, scores, financials, or named PII anywhere.
- Audit scores are computed from the user's own answers; tax figures from the user's own
  inputs; certification from real audit/enrollment data.
- External AI integration degrades to an honest "unavailable" state without blocking.
- Empty catalogs (training) show honest empty states until seeded.

## Verification
- `tsc --noEmit` (apps/web): **0 errors in business-portal files** and 0 in the i18n
  package; no new errors introduced outside the folder.
- `eslint src/features/business-portal/**`: **0 errors, 0 warnings**.

## Outstanding (see shared-requests-business-portal.md + db-requests-business-portal.sql)
- Enable RLS + policies on all `biz_*` tables (currently disabled).
- Add `id`/`created_at` column defaults to the public mirror.
- Seed `biz_training_courses` (0 rows today).
- Confirm `ai-chat` provider keys for live inclusive-language feedback.
