/**
 * academyApi.ts — Centralized data layer for the IMKON Academy surface.
 *
 * Every read/write maps to a deployed, runtime-tested Supabase RPC, view or
 * table reached through the established untyped escape hatch (`supabaseAny`).
 * Nothing here fabricates data: when a backing bridge is absent (e.g. there is
 * no `edu_lessons` bridge yet) callers receive an honest empty/“pending” state
 * rather than invented content.
 *
 * Backing objects (all live in production):
 *   - public.list_courses              → catalogue
 *   - public.get_course_by_slug        → course detail (+ lessons, null today)
 *   - public.enroll_in_course          → enrolment
 *   - public.get_my_enrollments        → learner dashboard
 *   - public.get_education_status      → assessment / enrolment summary
 *   - public.toggle_education_bookmark → save / unsave
 *   - public.events                    → live events / webinars (public read)
 *   - public.event_registrations       → register for an event (own rows)
 *   - public.doc_certificates          → earned certificates (own rows)
 *   - public.notifications             → persist learner intent (own rows)
 */
import { supabaseAny } from '@/lib/supabase';

// ─── Dev-only logger (no console.* in production) ───────
const isDev = Boolean(import.meta.env?.DEV);
function logError(scope: string, err: unknown): void {
  if (isDev) {
    console.error(`[academy:${scope}]`, err);
  }
}

// ─── Localization helper ────────────────────────────────
// Course rows expose title_uz / title_ru / title_en columns. The UI supports
// four languages; uz-cyrl is the Cyrillic script of Uzbek with no separate DB
// column, so it falls back to the Latin uz value (per IMKON canon).
interface LocalizedTriple {
  title_uz?: string | null;
  title_ru?: string | null;
  title_en?: string | null;
}

export function localizedTitle(row: LocalizedTriple, lang: string): string {
  if (lang.startsWith('ru')) return row.title_ru ?? row.title_uz ?? row.title_en ?? '';
  if (lang.startsWith('en')) return row.title_en ?? row.title_uz ?? row.title_ru ?? '';
  // uz + uz-cyrl resolve to the Latin uz column.
  return row.title_uz ?? row.title_ru ?? row.title_en ?? '';
}

// ─── Types ──────────────────────────────────────────────

export interface AcademyCourse {
  id: string;
  slug: string;
  level: string;
  rating: number | null;
  category: string;
  title_uz: string | null;
  title_ru: string | null;
  title_en: string | null;
  price_uzs: number | null;
  thumbnail_url: string | null;
  description_uz: string | null;
  duration_hours: number;
  enrolled_count: number;
  instructor_name: string | null;
  is_free_for_pwd: boolean;
  accessibility_features: string[] | null;
  certification_authority: string | null;
  suitable_for_disabilities: string[] | null;
}

export interface AcademyLesson {
  id: string;
  title: string;
  duration_minutes: number;
  order_index: number;
}

export interface AcademyCourseDetail extends AcademyCourse {
  /** null today: there is no `edu_lessons` bridge yet (honest pending state). */
  lessons: AcademyLesson[] | null;
  preview_video_url: string | null;
  transcript_url: string | null;
  audio_description_url: string | null;
  sign_language_track_url: string | null;
  instructor_avatar: string | null;
}

export interface AcademyEnrollment {
  enrollment_id: string;
  course_id: string;
  title_uz: string;
  slug: string;
  category: string;
  level: string;
  duration_hours: number;
  thumbnail_url?: string | null;
  instructor_name?: string | null;
  progress_percentage?: number | null;
  enrolled_at: string;
  completed_at?: string | null;
}

export interface AcademyStatus {
  has_assessment: boolean;
  enrolled_count: number;
  recommended_course_ids?: string[];
}

export interface AcademyEvent {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  location: string | null;
  city: string | null;
  is_online: boolean;
  meeting_url: string | null;
  start_time: string;
  end_time: string | null;
  max_attendees: number | null;
  is_accessible: boolean;
  accessibility_features: string[] | null;
  image_url: string | null;
  status: string;
}

export interface AcademyCertificate {
  id: string;
  name: string;
  issuer: string | null;
  cert_type: string | null;
  issued_at: string | null;
  verified: boolean;
  file_url: string | null;
  qr_code_url: string | null;
  created_at: string;
}

// ─── Course catalogue ───────────────────────────────────

/** List courses with optional filters (RPC: public.list_courses). */
export async function listCourses(params?: {
  category?: string;
  level?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<AcademyCourse[]> {
  const { data, error } = await supabaseAny.rpc('list_courses', {
    p_category: params?.category ?? null,
    p_level: params?.level ?? null,
    p_search: params?.search ?? null,
    p_limit: params?.limit ?? 50,
    p_offset: params?.offset ?? 0,
  });
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as AcademyCourse[];
}

/**
 * Featured courses for the landing surface.
 *
 * There is no `featured` flag on the catalogue today, so "featured" is honestly
 * defined as the first N real courses returned by list_courses (most-recent /
 * default order). Nothing is fabricated — these are real catalogue rows.
 */
export async function getFeaturedCourses(limit = 6): Promise<AcademyCourse[]> {
  return listCourses({ limit });
}

/** Get full course detail by slug (RPC: public.get_course_by_slug). */
export async function getCourseBySlug(slug: string): Promise<AcademyCourseDetail | null> {
  const { data, error } = await supabaseAny.rpc('get_course_by_slug', { p_slug: slug });
  if (error) throw error;
  return (data as AcademyCourseDetail | null) ?? null;
}

// ─── Enrolment ──────────────────────────────────────────

/** Enroll the current user in a course (RPC: public.enroll_in_course). */
export async function enrollInCourse(
  courseId: string,
): Promise<{ status: 'enrolled' | 'already_enrolled'; enrollment_id?: string }> {
  const { data, error } = await supabaseAny.rpc('enroll_in_course', { p_course_id: courseId });
  if (error) throw error;
  return data as { status: 'enrolled' | 'already_enrolled'; enrollment_id?: string };
}

/** Get the current user's enrollments (RPC: public.get_my_enrollments). */
export async function getMyEnrollments(): Promise<AcademyEnrollment[]> {
  const { data, error } = await supabaseAny.rpc('get_my_enrollments');
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as AcademyEnrollment[];
}

/** Summary of the user's academy status (RPC: public.get_education_status). */
export async function getAcademyStatus(): Promise<AcademyStatus> {
  const { data, error } = await supabaseAny.rpc('get_education_status');
  if (error) throw error;
  return (data as AcademyStatus) ?? { has_assessment: false, enrolled_count: 0 };
}

/** Toggle a course bookmark (RPC: public.toggle_education_bookmark). */
export async function toggleBookmark(courseId: string): Promise<{ saved: boolean }> {
  const { data, error } = await supabaseAny.rpc('toggle_education_bookmark', {
    p_item_type: 'course',
    p_item_id: courseId,
  });
  if (error) throw error;
  return data as { saved: boolean };
}

// ─── Live events ────────────────────────────────────────

/** List events ordered by start time (table: public.events, public read). */
export async function listEvents(limit = 30): Promise<AcademyEvent[]> {
  const { data, error } = await supabaseAny
    .from('events')
    .select(
      'id,title,description,category,location,city,is_online,meeting_url,start_time,end_time,max_attendees,is_accessible,accessibility_features,image_url,status',
    )
    .order('start_time', { ascending: true })
    .limit(limit);
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as AcademyEvent[];
}

/**
 * Register the current user for an event (table: public.event_registrations).
 * RLS scopes inserts to auth.uid(); returns 'already_registered' on the unique
 * (event_id, user_id) conflict so the UI can be honest.
 */
export async function registerForEvent(
  eventId: string,
  accommodationsNeeded?: string,
): Promise<{ status: 'registered' | 'already_registered' }> {
  const { error } = await supabaseAny.from('event_registrations').insert({
    event_id: eventId,
    accommodations_needed: accommodationsNeeded?.trim() ? accommodationsNeeded.trim() : null,
    status: 'registered',
  });
  if (error) {
    // 23505 = unique_violation → the user is already registered.
    if ((error as { code?: string }).code === '23505') {
      return { status: 'already_registered' };
    }
    throw error;
  }
  return { status: 'registered' };
}

/** IDs of events the current user is already registered for (own rows via RLS). */
export async function getMyEventRegistrationIds(): Promise<string[]> {
  const { data, error } = await supabaseAny.from('event_registrations').select('event_id');
  if (error) throw error;
  return (Array.isArray(data) ? data : []).map((r: { event_id: string }) => r.event_id);
}

// ─── Certificates ───────────────────────────────────────

/** The current user's earned certificates (view/table: public.doc_certificates). */
export async function getMyCertificates(): Promise<AcademyCertificate[]> {
  const { data, error } = await supabaseAny
    .from('doc_certificates')
    .select('id,name,issuer,cert_type,issued_at,verified,file_url,qr_code_url,created_at')
    .order('issued_at', { ascending: false });
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as AcademyCertificate[];
}

// ─── Lesson bridge feature-detect ───────────────────────

/**
 * Detect whether the lesson-content bridge exists yet.
 *
 * Lessons live in `education.lessons` / `education.lesson_progress` but there is
 * no public bridge view (`edu_lessons`) exposed to the client. Probing for it
 * lets the LearningInterface show an honest "lesson tracking pending bridge"
 * state instead of pretending playback/progress works. Returns false when the
 * relation is missing (PostgREST error code 42P01 / PGRST205).
 */
export async function hasLessonBridge(): Promise<boolean> {
  try {
    const { error } = await supabaseAny.from('edu_lessons').select('id').limit(1);
    if (!error) return true;
    const code = (error as { code?: string }).code ?? '';
    if (code === '42P01' || code === 'PGRST205' || code === 'PGRST202') return false;
    // Other errors (e.g. RLS) still imply the relation exists.
    return true;
  } catch (err) {
    logError('hasLessonBridge', err);
    return false;
  }
}

/**
 * Persist the learner's "mark lesson complete" intent as a notification row.
 *
 * Until the lesson-progress bridge ships, completing a lesson cannot update
 * real progress. Rather than fake it, we record the user's intent in their own
 * notifications (RLS: user_id = auth.uid()) so it is durable and auditable. The
 * UI tells the user plainly that full tracking is pending.
 */
export async function recordLessonIntent(params: {
  userId: string;
  courseSlug: string;
  courseTitle: string;
  lessonTitle: string;
}): Promise<void> {
  const { error } = await supabaseAny.from('notifications').insert({
    user_id: params.userId,
    type: 'academy_lesson_intent',
    title: params.courseTitle,
    body: params.lessonTitle,
    action_url: `/dashboard/academy?screen=detail&slug=${encodeURIComponent(params.courseSlug)}`,
    is_read: false,
  });
  if (error) throw error;
}
