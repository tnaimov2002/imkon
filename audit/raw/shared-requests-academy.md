# Shared Requests — academy feature

These items are OUTSIDE the `academy` feature folder's ownership (DB bridges /
grants for the `education` schema). The academy client tolerates their absence
gracefully today — it feature-detects and shows honest "being prepared" /
"tracking pending" states — but the following must be actioned centrally for the
learning surface to become fully functional end-to-end.

## 1. Expose a public lesson bridge for `education.lessons` (REQUIRED for real lessons)

**Why:** `supabase-js` can only reach the `public` schema (the `schema` option is
silently ignored per IMKON canon). Lessons live in `education.lessons` /
`education.lesson_progress` but there is **no public bridge** the client can read.
`get_course_by_slug` returns `lessons: null` today, and
`academyApi.hasLessonBridge()` probes `public.edu_lessons`, which does not exist.

Until this ships, `LearningInterface` and the CourseDetail "Syllabus" tab show an
honest "lesson content being prepared" state — never fabricated module/lesson
trees.

**Requested (one of):**

- A `public.edu_lessons` `security_invoker` view over `education.lessons`
  exposing at least: `id`, `course_id`, `title` (or localized `title_uz/ru/en`),
  `duration_minutes`, `order_index`. Grant `SELECT` to `authenticated`.
  - This is the relation `hasLessonBridge()` already probes; once present the UI
    lights up automatically.
- OR extend `public.get_course_by_slug` to populate the existing `lessons` array
  in its JSON result (the client already renders `course.lessons` when non-null,
  shape: `{ id, title, duration_minutes, order_index }`).

## 2. Lesson-progress write bridge (REQUIRED for real "mark complete")

**Why:** "Mark lesson complete" cannot update real progress without a writable
bridge to `education.lesson_progress`. Today the client **honestly** persists the
learner's *intent* as a `public.notifications` row
(`type = 'academy_lesson_intent'`, RLS `user_id = auth.uid()`) and tells the user
plainly that full tracking is pending — it never fakes completion or progress %.

**Requested:**

- A `public.upsert_lesson_progress(p_lesson_id uuid, p_completed boolean)`
  SECURITY DEFINER RPC writing `education.lesson_progress` scoped to
  `auth.uid()`, returning the updated row / new course progress %.
- AND surface a real `progress_percentage` in `public.get_my_enrollments`
  (the `AcademyEnrollment` type already carries optional `progress_percentage`;
  `MyCourses` renders a real progress bar only when it is a number).

Once #1 and #2 land, `LearningInterface` can swap the "tracking pending" panel
for a real lesson list + working completion, with no further client changes to
the data contracts already defined in `academyApi.ts`.

## 3. (Optional) Certificate assets for download / QR

`EarnedCertificates` reads `public.doc_certificates` and renders **Download** only
when `file_url` is present and **QR code** only when `qr_code_url` is present
(honest gating — no dead buttons). No action required for correctness; this note
just records that those columns must be populated for those affordances to appear.

## 4. (Optional) Confirm `public.events` columns used by LiveEvents

`LiveEvents` selects from `public.events`:
`id,title,description,category,location,city,is_online,meeting_url,start_time,
end_time,max_attendees,is_accessible,accessibility_features,image_url,status`
and inserts into `public.event_registrations`
(`event_id, accommodations_needed, status`, RLS `user_id = auth.uid()`, unique
`(event_id, user_id)` → handled as `already_registered`). These are reported as
already deployed and runtime-tested; flagged here only so the central owner can
confirm the `event_registrations.accommodations_needed` column exists (the insert
sends `null` when empty, which is safe if the column is nullable / absent-tolerant
— if the column does not exist, drop it from the insert).
