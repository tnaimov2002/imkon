# Remediation Log — IMKON Academy (`academy`)

Route: `/dashboard/academy` · Feature folder: `apps/web/src/features/academy`
Namespace: `academy` (skeleton `{}` → ~150 keys × 4 locales, all real translations).
Data: deployed + runtime-tested `education` RPCs via `supabaseAny` (public schema),
`public.events` / `public.event_registrations`, `public.doc_certificates`,
`public.notifications`.

## Summary

The entire Academy surface was inline mock data with dead controls: a 30-course
catalog array, a single hardcoded course shown for *every* slug, a fake video
player with non-functional play/CC/mark-complete buttons, fabricated enrollments,
certificates, learning paths, instructors, and live events. The service layer
(`academyApi.ts`), `useScreen.ts` URL-state, `AcademyCatalog`, and `CourseDetail`
had already been rewritten to real RPCs in a prior pass; this pass finished the
remaining mock screens, the landing surface, the URL/category wiring, the CSS
a11y layer, and the full i18n namespace.

**Additive only.** Outside the feature folder, only this feature's four
`academy.json` locale files were edited (they were empty `{}`). No DB migrations
were run; cross-folder DB needs are recorded in
`shared-requests-academy.md`. No git operations.

**Honesty:** no fabricated courses, people, ratings, metrics, progress, or
certificates. Every absent backend is a feature-detected honest state.

## Files changed (all within `apps/web/src/features/academy/`)

- **AcademyLanding.tsx** — removed `role="banner"` (the dashboard shell owns the
  banner landmark; hero is now a labelled `<section>`). Featured strip + total
  stat come from real `list_courses` (one read, `slice(0,6)` + real count).
  Removed fabricated "10K+ talabalar / 30+ o'qituvchilar / 4.8 baho" tiles —
  only honest derived values (real course count, category count) remain.
  Category tiles are now real `<button>`s that open the catalogue pre-filtered.
  Replaced decorative emoji with `aria-hidden` lucide icons; full i18n; loading/
  error/empty states for featured.
- **AcademyPage.tsx** — wired new `category` URL param into the catalog,
  `onOpenCategory` (landing → catalog), `onStartLearning` into LearningPaths,
  `onOpenCourse` into both LearningInterface and InstructorDirectory.
- **useScreen.ts** — additive `cat` search param (`category`, `openCatalogCategory`);
  `go()` now clears slug + category so views never inherit stale state.
- **AcademyCatalog.tsx** — additive `initialCategory` prop (honors only known
  categories) so the landing category tiles deep-link into a pre-filtered catalog.
- **academyApi.ts** — added `getFeaturedCourses` (honest: first N real catalogue
  rows, no `featured` flag invented); removed an unused `eslint-disable` directive.
- **MyCourses.tsx** — full rewrite. Real `get_my_enrollments` (RLS auth.uid()),
  honest signed-out gate, loading/error/empty states, stats derived from real
  rows (active vs `completed_at`), each row opens its **own** real slug (was
  hardcoded `'pwd-rights'`), progress bar only when a real `progress_percentage`
  exists. Full i18n; `aria-live` stats; lucide icons.
- **LearningInterface.tsx** — full rewrite. Enrolment-gated against real
  `get_my_enrollments` (honest sign-in / not-enrolled gates). Feature-detects the
  lesson bridge (`hasLessonBridge()`): renders real `course.lessons` if present,
  otherwise an honest "lesson content being prepared" panel — no fake player,
  timecode, CC, or speed controls. "Mark lesson complete" persists the learner's
  **intent** to `public.notifications` (`recordLessonIntent`, RLS auth.uid()) and
  states plainly that full tracking is pending the bridge. Full i18n.
- **LiveEvents.tsx** — full rewrite. Real `public.events`, split upcoming/past by
  `start_time`. Registration → real `public.event_registrations` insert behind a
  confirmation `Dialog` with optional accommodations note; already-registered
  detected from the user's own rows (`getMyEventRegistrationIds`) — no fake
  "JONLI / 156 tomoshabin / recordings". `23505` → honest "already registered".
  Join link only when registered + online + real `meeting_url`. Full i18n,
  locale-aware date formatting.
- **EarnedCertificates.tsx** — full rewrite. Real `public.doc_certificates`
  (own rows). Honest empty state (no sample cert). **Download** renders only with
  a real `file_url`; **QR** only with a real `qr_code_url`; **Verified** badge
  only when the row is actually verified. "In progress" count derived honestly
  from real active enrolments. Full i18n, locale-aware dates.
- **LearningPaths.tsx** — full rewrite. No invented paths/metrics: a "path" is an
  honest grouping of the **real** catalogue by category with true course count +
  summed hours. "Start" enrols the user in the **first real course** of that
  category (`enroll_in_course`) then opens it — exactly per mission. Honest
  sign-in gate, loading/error/empty, `already_enrolled` handling. Full i18n.
- **InstructorDirectory.tsx** — full rewrite. No fabricated instructors/ratings/
  student counts: derives the distinct real `instructor_name` values that
  actually appear on catalogue courses, with the true course list each teaches
  (expandable, ARIA `aria-expanded`/`aria-controls`); each course opens its real
  detail. Honest loading/error/empty.
- **academy.css** — added the missing `@keyframes acad-spin` + `.acad-spin`
  (used by every data state); WCAG 2.2 AAA `:focus-visible` ring (3px `#064e3b`,
  offset) on buttons/cards/tabs/back; `prefers-reduced-motion` disables spin/
  transitions/hover-lift.
- **i18n** `packages/i18n/src/locales/{en,uz,uz-cyrl,ru}/academy.json` — populated
  the empty skeleton namespace with real translations in all four locales
  (uz-cyrl = Cyrillic transliteration of uz Latin, per canon).

## Honest / pending states (no fabrication)

- **Lessons & progress:** no `edu_lessons` public bridge → "being prepared" /
  "tracking pending" + intent persisted to notifications. See
  `shared-requests-academy.md` §1–2 for the central bridge/RPC requests.
- **Featured / paths / instructors:** derived from the real catalogue, not a
  curated table that doesn't exist; labelled accordingly.
- **Certificates / live events:** download/QR/join-link gated on real columns.

## Writes (all zod-free RPC contracts already validated server-side, RLS-scoped)

- `enroll_in_course` (CourseDetail confirm Dialog, LearningPaths start) — useAuth
  gate + toast + loading + `already_enrolled` honesty.
- `toggle_education_bookmark` (CourseDetail) — optimistic + rollback + toast.
- `event_registrations` insert (LiveEvents confirm Dialog) — useAuth gate + toast
  + `already_registered` honesty + optional accommodations.
- `notifications` insert (LearningInterface mark-complete intent) — useAuth gate
  (`user.id`) + toast.

All write entry points: behind `useAuth` checks, with loading state + sonner
toasts; destructive/commit actions (enrol, register) go through the shared
`Dialog` confirm component.

## Accessibility (WCAG 2.2 AAA targeting)

- Removed page-level `role="banner"` from the in-dashboard hero.
- WAI-ARIA tabs already in CourseDetail (roving tabindex, arrow/Home/End).
- AAA-grade visible focus ring on all interactive academy controls.
- `prefers-reduced-motion` honored.
- All decorative icons `aria-hidden`; spinners carry `aria-label`; data regions
  use `aria-live="polite"` + `aria-busy`; ≥44px touch targets on controls.
- Instructor accordion uses `aria-expanded` / `aria-controls`.

## Verification

- **Type-check** (`tsc --noEmit`, full app): **0 errors in academy files**. The
  only error in the whole run is a pre-existing foreign one in `features/buddy`
  (`BuddyFind.tsx` — not this feature; concurrency gate = own-files-clean).
- **Lint** (`eslint src/features/academy/`): **0 errors, 0 warnings** (also
  cleared a pre-existing unused `eslint-disable` in academyApi.ts).
- **Tests**: `src/__tests__/navigation.test.tsx` — 3/3 pass (academy route smoke
  unaffected by the prop/URL-state changes).
- **i18n JSON**: all four `academy.json` files parse (validated).

## Follow-ups (central, see shared-requests-academy.md)

1. `public.edu_lessons` bridge (or populate `get_course_by_slug.lessons`).
2. `public.upsert_lesson_progress` RPC + real `progress_percentage` in
   `get_my_enrollments`.
3. Populate `doc_certificates.file_url` / `qr_code_url` for download/QR.
4. Confirm `event_registrations.accommodations_needed` column.
