# Remediation Log — Education feature

Scope: `apps/web/src/features/education/*` + `packages/i18n/src/locales/{uz,uz-cyrl,ru,en}/education.json`.

## Key correction to the audit baseline (verified live)

The `education.json` findings repeatedly claim the RPCs "do not exist in any
migration" and the code therefore silently fails. **This is stale.** Verified
against the live `imkon` project (`dlvcdapagepotuzwhzzr`) via SQL:

- All 11 RPCs exist in the **public** schema and are runtime-tested:
  `list_courses, list_institutions, get_course_by_slug, get_institution_by_slug,
  enroll_in_course, get_my_enrollments, get_education_status,
  save_interest_assessment, save_quiz_response, get_recommended_institutions,
  toggle_education_bookmark`.
- `education.institutions.type` CHECK = `university|vocational|online|bootcamp|training_center|academy`
  — **exactly** matches the UI `TYPES` array. The "enum mismatch" finding is stale.
- `accessibility_score` is a real `0..100` column (RPC returns e.g. 85). The
  "fabricated accessibility_score" finding is stale (the fabrication only lived in
  the now-removed `public.institutions` fallback).
- `list_courses`/`list_institutions` return `rating` that is **null when unrated**
  → rendered honestly as "no ratings yet" / "Hali baho yo'q".
- `ai-chat` edge function is deployed (v2, verify_jwt=true).

So remediation focused on: clean wiring to the real RPCs, removing the fabricated
fallback/canned-AI paths, surfacing errors honestly (toast + retry), and a11y/i18n.

---

## educationApi.ts — full rewrite
- **Before:** mixed `supabase.rpc as any` casts; `getEducationStatus`/`listInstitutions`
  swallowed every error in try/catch and returned empty defaults or a column-drifted
  fallback to `public.institutions` (mapping `is_accessible`→`free_for_pwd`,
  `slug = id.slice(0,8)` → dead detail links, `accessibility_score: is_accessible?80:0`).
  `generateQuiz`/`analyzeAssessment` returned large hardcoded Uzbek quiz banks and
  fixed career results on any failure (canned content presented as AI).
- **After:**
  - Every function calls the real deployed RPC via `supabaseAny.rpc(...)` and
    **throws on error** so callers can show toast + retry. Removed the fabricated
    `public.institutions` fallback and all `id.slice(0,8)` slug fabrication.
  - Added `listCourses`, `getCourseBySlug`, `enrollInCourse`, **`getMyEnrollments`**
    (new), typed `EnrollmentCard`.
  - `rating`/`accessibility_score` typed as nullable.
  - `callDiscoveryChat` now uses `supabaseAny.functions.invoke('ai-chat',{body:{messages,context:'education'}})`
    (canonical pattern) and throws a new `AiUnavailableError` on invoke error OR
    `provider === 'fallback'` OR empty content.
  - `generateQuiz`/`analyzeAssessment` parse the model JSON and **throw `AiUnavailableError`**
    when unreachable/unparseable — **no canned career/quiz data is ever returned**.
    Removed `getDefaultQuizQuestions` / `getDefaultAssessmentResults` entirely.
  - Replaced all `console.*` with a dev-only `logError` helper (gated on `import.meta.env.DEV`).

## CourseCatalog.tsx
- **Before:** direct `(supabase.rpc as any)('list_courses')`, swallowed errors → permanent
  empty state; pervasive hardcoded Uzbek (`'Bepul va qulay kurslar…'`, `'Kurs qidirish…'`,
  `'Hech qanday kurs topilmadi'`, `"o'quvchi"`, ACCESSIBILITY_LABELS/LEVEL_LABEL/CATEGORIES maps).
- **After:** uses `api.listCourses`; added **error + retry** state distinct from empty;
  all labels routed through `t('courses.*')` (category/level/accessibility maps localized);
  ratings show "no ratings yet" when null with `aria-label`; emoji marked `aria-hidden`;
  results region wrapped in `aria-live="polite" aria-busy`.

## CourseDetailPage.tsx
- **Before:** default `t` namespace + hardcoded Uzbek everywhere; `get_course_by_slug` and
  `enroll_in_course` via `(supabase.rpc as any)`; enroll failure **silent** (only spinner
  reset, dialog stayed open); `!session` was a silent no-op; no error/retry on load.
- **After:** `education` namespace; `api.getCourseBySlug` + `api.enrollInCourse`; distinct
  **error vs not-found** states with retry; enroll shows **sonner toasts**
  (success / already_enrolled / error) and an `sr-only role="status"` success announcement;
  unauthenticated users get a toast + disabled confirm + in-dialog notice instead of a no-op;
  all strings localized. **New:** accessible bookmark button (`aria-pressed`) wired to
  `toggle_education_bookmark` with **optimistic update + rollback** on failure + toasts.

## InterestDiscoveryChat.tsx
- **Before:** `setTimeout(onComplete, 2000)` fixed-delay auto-nav; AI errors caught and
  shown as a generic Uzbek string; typing indicator had no accessible text; save errors
  swallowed with `console.error`.
- **After:** completion sets state and renders an explicit **"Continue to quiz" control**
  (no time-based navigation); dedicated honest **AI-unavailable** screen (retry +
  skip-to-catalog) when `AiUnavailableError` is thrown on init/turn; typing indicator has
  `role="status"` + `sr-only` "AI yozmoqda"; send button `aria-label` toggles to "Sending";
  save failures surface a toast.

## InterestAnalysisQuiz.tsx
- **Before:** `generateQuiz` failure silently produced empty/canned questions; radiogroup
  had no arrow-key support / roving tabindex; save errors `console.error`; analysis failure
  passed `{error:true}` silently.
- **After:** honest **AI-unavailable** state (retry + skip) when generation fails — never
  canned questions; **roving-tabindex radiogroup** with Arrow/Home/End handling and
  `aria-labelledby`; progress bar has `role="progressbar"`; save errors toast; analysis
  `AiUnavailableError` toasts and Results renders an honest unavailable panel.

## AssessmentResults.tsx
- **Before:** "Start learning" and "Browse all courses" both called the same `onBrowse`
  (→ institutions, not courses) — labels misrepresented behavior; recommended-institutions
  had loading only (no empty/error); no handling of upstream `{error:true}`.
- **After:** `onStartLearning` → courses, `onBrowseInstitutions` → institutions (wired in
  EducationPage); added **empty + error + retry** states for institutions; honest
  unavailable panel when `career_paths` is empty; ratings null-safe with `aria-label`;
  path-card toggle has `aria-expanded`.

## EducationWelcomeScreen.tsx
- **Before:** enrolled-courses section was a non-interactive placeholder (heading + count,
  no list); `'PWD uchun bepul'` literal; ratings assumed non-null.
- **After:** renders the **real enrolled-courses list** via `getMyEnrollments` with links to
  CourseDetailPage, progress/completed status, and labels; recommended-institution loads are
  individually error-tolerant; localized free-for-pwd badge; null-safe ratings with `aria-label`.

## InstitutionCatalog.tsx
- **Before:** errors swallowed (`console.error`); `'PWD uchun bepul'` literal; ratings assumed
  non-null; dismiss `aria-label="Yopish"` hardcoded.
- **After:** **error + retry** state; null-safe ratings ("no ratings yet"); localized badge +
  dismiss label; results wrapped in `aria-live`; decorative icons `aria-hidden`.
  (TYPES array already matches the DB enum — left as-is, verified correct.)

## InstitutionDetailPage.tsx
- **Before:** `renderAccessValue` signalled accessibility status by **color+icon only**
  (WCAG 1.4.1 fail on safety data); review stars color-only with no text alt; hardcoded
  Uzbek (`'Maskan topilmadi'`, emoji format/language labels, audit-empty text, score labels,
  review status); `reviews_tab as Tab` double-cast bypassing the union.
- **After:** accessibility status now carries an **icon + text token** (Ha/Yo'q/Qisman/
  So'rov bo'yicha/Baholanmagan) with semantic color — never color-only; review stars wrapped
  in `role="img"` + `aria-label` (`{{rating}} yulduz`), individual stars `aria-hidden`; all
  format/language/status/score/not-found strings localized; **`Tab` union now includes
  `'reviews'` and the `as Tab` casts are removed**; added load **error + retry** state; tabs
  use `role="tablist"/"tab"` + `aria-selected`.

## AssessmentExitModal.tsx
- **Before:** no focus restore on close; `aria-label={title}` only; close `aria-label="Yopish"`.
- **After:** captures `document.activeElement` on open and **restores focus** on close;
  `aria-labelledby`/`aria-describedby` wired to the rendered h2/body; localized close label;
  icons `aria-hidden`.

## EducationPage.tsx
- Wired new props: `AssessmentResults` gets `onStartLearning={goToCourses}` +
  `onBrowseInstitutions={goToInstitutions}`; `EducationWelcomeScreen` gets
  `onViewCourse={goToCourseDetail}`. (Additive; no routes/exports removed.)

## i18n — en / ru / uz-cyrl backfill + uz extension
- **Before:** en/ru/uz-cyrl were 65-line stubs (~70% of keys missing); many UI strings
  rendered as raw keys in non-Uzbek languages.
- **After:** all four files extended to an identical **293-key** set with real translations
  (uz-cyrl = Cyrillic of uz). New namespaces added: `courses.*`, `course_detail.*`,
  `bookmark.*`, plus `*.error/retry/no_rating/rating_label/loading/ai_unavailable*` and
  status tokens for the accessibility audit. Verified key-identical across uz/en/ru/uz-cyrl.

---

## Verification
- `tsc --noEmit` (apps/web): **0 errors** total; education files clean.
- `eslint src/features/education/**`: **exit 0** (no errors, no warnings).
- i18n key-parity check: all four locales = 293 keys, 0 missing / 0 extra vs uz.

## Open items / notes
- The audit `education.json` "missing-backend" P1 findings are **stale** — all RPCs are
  deployed; no DB migration work was needed from this agent (RPCs verified live, not authored).
- `getCourseBySlug` returns `unknown` from the API layer (RPC returns a free-form jsonb);
  CourseDetailPage casts to its local `CourseDetail` shape. If a typed RPC contract is later
  codegen'd into `@imkon/types`, tighten this.
- Bookmark UI was added only on CourseDetailPage (the natural "save" surface). Institution
  bookmarking could be added later using the same `toggleBookmark('institution', id)` path.
- No shared-folder changes were required; no shared-requests file needed.
