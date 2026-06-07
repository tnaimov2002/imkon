/**
 * educationApi.ts — Centralized API service for the Education module.
 *
 * Every function maps to a deployed, runtime-tested Supabase RPC (public schema)
 * or the deployed `ai-chat` edge function. RPCs are reached via `supabaseAny.rpc`
 * (the established untyped escape hatch) and errors are thrown so callers can
 * surface honest toast / retry UI. Nothing here fabricates data: when the AI
 * service is unreachable the helpers report it honestly instead of returning
 * canned "personalized" results.
 */
import { supabaseAny } from '@/lib/supabase';

// ─── Dev-only logger (no console.* in production) ───────
const isDev = Boolean(import.meta.env?.DEV);
function logError(scope: string, err: unknown): void {
  if (isDev) {
    console.error(`[education:${scope}]`, err);
  }
}

// ─── Types ──────────────────────────────────────────────

export interface Institution {
  id: string;
  name_uz: string;
  name_ru?: string;
  name_en?: string;
  slug: string;
  type: string;
  description_uz?: string;
  city: string;
  region?: string;
  rating: number | null;
  review_count: number;
  student_count?: number;
  founded_year?: number;
  formats?: string[];
  free_for_pwd: boolean;
  accessibility_score?: number | null;
  logo_url?: string;
  hero_image_url?: string;
  specializations?: string[];
  languages_of_instruction?: string[];
  website?: string;
}

export interface InstitutionDetail extends Institution {
  description_ru?: string;
  full_description?: Record<string, unknown>;
  mission_statement?: Record<string, unknown>;
  accreditation?: Record<string, unknown>;
  accreditation_number?: string;
  accreditation_valid_until?: string;
  size_category?: string;
  graduate_count?: number;
  instructor_count?: number;
  awards?: unknown[];
  statistics?: Record<string, unknown>;
  affiliations?: unknown[];
  accessibility_audit?: Record<string, unknown>;
  accessibility_audit_date?: string;
  address_line?: string;
  district?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  landmarks?: string[];
  public_transport?: Record<string, unknown>;
  parking_info?: Record<string, unknown>;
  phones?: Record<string, string>;
  emails?: Record<string, string>;
  social_media?: Record<string, string>;
  admissions_contact?: Record<string, string>;
  accessibility_office?: Record<string, string>;
  photos_urls?: string[];
  photo_categories?: Record<string, string[]>;
  weekly_hours?: Record<string, unknown>;
  holiday_closures?: unknown[];
  tuition_details?: Record<string, unknown>;
  financial_aid_options?: Record<string, unknown>;
  free_for_pwd_criteria?: Record<string, unknown>;
  application_deadlines?: unknown[];
  required_documents?: unknown[];
  application_process?: unknown[];
  is_verified?: boolean;
  courses: CourseCard[];
  instructors: InstructorCard[];
  reviews: ReviewCard[];
}

export interface CourseCard {
  id: string;
  title_uz: string;
  title_ru?: string;
  slug: string;
  category: string;
  level: string;
  duration_hours: number;
  is_free_for_pwd: boolean;
  instructor_name?: string;
  enrolled_count: number;
  rating: number | null;
  accessibility_features?: string[];
  description_uz?: string;
  thumbnail_url?: string;
}

export interface InstructorCard {
  id: string;
  full_name: string;
  title?: string;
  department?: string;
  photo_url?: string;
  years_experience?: number;
  subjects_taught?: string[];
  bio?: Record<string, unknown>;
  credentials?: unknown[];
}

export interface ReviewCard {
  id: string;
  rating: number;
  review_text?: string;
  student_status?: string;
  disclosed_disability?: string;
  helpful_votes: number;
  institution_response?: string;
  created_at: string;
}

export interface EnrollmentCard {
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

export interface EducationStatus {
  has_assessment: boolean;
  assessment_id?: string;
  assessment_date?: string;
  discovery_data?: Record<string, unknown>;
  quiz_data?: Record<string, unknown>;
  assessment_results?: AssessmentResults;
  recommended_institution_ids?: string[];
  recommended_course_ids?: string[];
  enrolled_count: number;
}

export interface CareerPath {
  title: string;
  match_percentage: number;
  explanation: string;
  required_skills: string[];
  salary_range?: string;
  remote_friendly: boolean;
  growth_prospects: string;
  accessibility_notes?: string;
}

export interface AssessmentResults {
  summary: string;
  career_paths: CareerPath[];
}

export interface QuizQuestion {
  id: string;
  type: 'scenario' | 'preference' | 'skill_interest' | 'ranking';
  text: string;
  options: QuizOption[];
}

export interface QuizOption {
  id: string;
  text: string;
  icon?: string;
}

/** Raised when the AI service (ai-chat) is unreachable or unconfigured. */
export class AiUnavailableError extends Error {
  constructor(message = 'AI service unavailable') {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

// ─── Course RPCs ────────────────────────────────────────

/** List courses with optional filters (RPC: public.list_courses). */
export async function listCourses(params?: {
  category?: string;
  level?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<CourseCard[]> {
  const { data, error } = await supabaseAny.rpc('list_courses', {
    p_category: params?.category ?? null,
    p_level: params?.level ?? null,
    p_search: params?.search ?? null,
    p_limit: params?.limit ?? 50,
    p_offset: params?.offset ?? 0,
  });
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as CourseCard[];
}

/** Get full course detail by slug (RPC: public.get_course_by_slug). */
export async function getCourseBySlug(slug: string): Promise<unknown | null> {
  const { data, error } = await supabaseAny.rpc('get_course_by_slug', { p_slug: slug });
  if (error) throw error;
  return data ?? null;
}

/** Enroll the current user in a course (RPC: public.enroll_in_course). */
export async function enrollInCourse(
  courseId: string,
): Promise<{ status: 'enrolled' | 'already_enrolled'; enrollment_id?: string }> {
  const { data, error } = await supabaseAny.rpc('enroll_in_course', { p_course_id: courseId });
  if (error) throw error;
  return data as { status: 'enrolled' | 'already_enrolled'; enrollment_id?: string };
}

/** Get the current user's enrollments (RPC: public.get_my_enrollments). */
export async function getMyEnrollments(): Promise<EnrollmentCard[]> {
  const { data, error } = await supabaseAny.rpc('get_my_enrollments');
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as EnrollmentCard[];
}

// ─── Institution RPCs ───────────────────────────────────

/** List institutions with filters (RPC: public.list_institutions). */
export async function listInstitutions(params?: {
  type?: string;
  city?: string;
  freeForPwd?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<Institution[]> {
  const { data, error } = await supabaseAny.rpc('list_institutions', {
    p_type: params?.type ?? null,
    p_city: params?.city ?? null,
    p_free_for_pwd: params?.freeForPwd ?? null,
    p_search: params?.search ?? null,
    p_limit: params?.limit ?? 20,
    p_offset: params?.offset ?? 0,
  });
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as Institution[];
}

/** Get full institution detail by slug (RPC: public.get_institution_by_slug). */
export async function getInstitutionBySlug(slug: string): Promise<InstitutionDetail | null> {
  const { data, error } = await supabaseAny.rpc('get_institution_by_slug', { p_slug: slug });
  if (error) throw error;
  return (data as InstitutionDetail | null) ?? null;
}

/** Get recommended institutions by IDs (RPC: public.get_recommended_institutions). */
export async function getRecommendedInstitutions(ids: string[]): Promise<Institution[]> {
  if (!ids.length) return [];
  const { data, error } = await supabaseAny.rpc('get_recommended_institutions', { p_ids: ids });
  if (error) throw error;
  return (Array.isArray(data) ? data : []) as Institution[];
}

// ─── Assessment RPCs ────────────────────────────────────

/** Check the user's education-module status (RPC: public.get_education_status). */
export async function getEducationStatus(): Promise<EducationStatus> {
  const { data, error } = await supabaseAny.rpc('get_education_status');
  if (error) throw error;
  return (data as EducationStatus) ?? { has_assessment: false, enrolled_count: 0 };
}

/** Save / update the interest assessment (RPC: public.save_interest_assessment). */
export async function saveAssessment(params: {
  assessmentId?: string;
  discoveryData?: Record<string, unknown>;
  quizData?: Record<string, unknown>;
  assessmentResults?: Record<string, unknown>;
  recommendedInstitutionIds?: string[];
  recommendedCourseIds?: string[];
  status?: string;
}): Promise<{ id: string; status: string }> {
  const { data, error } = await supabaseAny.rpc('save_interest_assessment', {
    p_assessment_id: params.assessmentId ?? null,
    p_discovery_data: params.discoveryData ?? null,
    p_quiz_data: params.quizData ?? null,
    p_assessment_results: params.assessmentResults ?? null,
    p_recommended_institution_ids: params.recommendedInstitutionIds ?? null,
    p_recommended_course_ids: params.recommendedCourseIds ?? null,
    p_status: params.status ?? 'in_progress',
  });
  if (error) throw error;
  return data as { id: string; status: string };
}

/** Save a single quiz response (RPC: public.save_quiz_response). */
export async function saveQuizResponse(params: {
  assessmentId: string;
  questionId: string;
  questionText: Record<string, unknown>;
  answerValue: Record<string, unknown>;
}): Promise<{ id: string }> {
  const { data, error } = await supabaseAny.rpc('save_quiz_response', {
    p_assessment_id: params.assessmentId,
    p_question_id: params.questionId,
    p_question_text: params.questionText,
    p_answer_value: params.answerValue,
  });
  if (error) throw error;
  return data as { id: string };
}

/** Toggle a bookmark (RPC: public.toggle_education_bookmark). */
export async function toggleBookmark(
  itemType: string,
  itemId: string,
): Promise<{ saved: boolean }> {
  const { data, error } = await supabaseAny.rpc('toggle_education_bookmark', {
    p_item_type: itemType,
    p_item_id: itemId,
  });
  if (error) throw error;
  return data as { saved: boolean };
}

// ─── AI (ai-chat edge function) ─────────────────────────

interface AiChatResponse {
  content: string;
  provider: string;
  tokens_used?: number;
}

/**
 * Call the deployed `ai-chat` edge function for education discovery.
 * Throws AiUnavailableError when the model is unreachable / returns a fallback
 * provider, so callers can show an honest "AI unavailable" state.
 */
export async function callDiscoveryChat(
  messages: Array<{ role: string; content: string }>,
): Promise<{ content: string; provider: string }> {
  let data: AiChatResponse | null = null;
  let invokeError: unknown = null;
  try {
    const res = await supabaseAny.functions.invoke('ai-chat', {
      body: { messages, context: 'education' },
    });
    data = res.data as AiChatResponse | null;
    invokeError = res.error;
  } catch (err) {
    invokeError = err;
  }

  if (invokeError) {
    logError('ai-chat', invokeError);
    throw new AiUnavailableError();
  }
  const content = (data?.content ?? '').toString();
  const provider = (data?.provider ?? '').toString();
  if (!content || provider === 'fallback') {
    throw new AiUnavailableError();
  }
  return { content, provider };
}

/**
 * Ask the AI to generate the quiz. Returns the parsed questions on success.
 * Throws AiUnavailableError if the AI is unreachable or the response is not
 * parseable — callers must surface an honest error/retry rather than presenting
 * fabricated questions as if they were AI-generated.
 */
export async function generateQuiz(
  discoveryData: Record<string, unknown>,
): Promise<QuizQuestion[]> {
  const systemPrompt = `Sen IMKON AI — ta'lim yo'nalishini aniqlash uchun test savollari yaratuvchisi.
Foydalanuvchi haqidagi quyidagi ma'lumotlar asosida 8-10 ta savoldan iborat test yaratib ber.

Foydalanuvchi ma'lumotlari:
${JSON.stringify(discoveryData)}

Savol turlari: scenario, preference, skill_interest
Har bir savol 3-5 javob variantiga ega bo'lsin.
Javobni quyidagi JSON formatida qaytaring:
[{"id":"q1","type":"scenario","text":"Savol matni","options":[{"id":"q1a","text":"Javob varinti"},...]},...]

Faqat JSON qaytaring, boshqa hech narsa yo'q.`;

  const result = await callDiscoveryChat([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: 'Test savollarini yarating' },
  ]);

  const parsed = parseJsonBlock(result.content);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new AiUnavailableError('Quiz generation returned no parseable questions');
  }
  return parsed as QuizQuestion[];
}

/**
 * Ask the AI to analyze the assessment and produce career paths. Throws
 * AiUnavailableError if the AI is unreachable or the response is unparseable —
 * never returns canned career results disguised as a personalized analysis.
 */
export async function analyzeAssessment(
  discoveryData: Record<string, unknown>,
  quizData: Record<string, unknown>,
): Promise<AssessmentResults> {
  const systemPrompt = `Sen IMKON AI — ta'lim yo'nalishi tahlilchisi.
Foydalanuvchi haqidagi ma'lumotlar va test javoblari asosida eng mos 3-5 ta
kasb/ta'lim yo'nalishini tavsiya qiling.

Discovery ma'lumotlari: ${JSON.stringify(discoveryData)}
Test javoblari: ${JSON.stringify(quizData)}

Javobni quyidagi JSON formatida qaytaring:
{
  "summary": "Foydalanuvchi haqida 2-3 jumlali tavsif",
  "career_paths": [
    {
      "title": "Kasb nomi",
      "match_percentage": 85,
      "explanation": "Nima uchun mos keladi (2-3 jumla)",
      "required_skills": ["ko'nikma1", "ko'nikma2"],
      "salary_range": "3-8 mln so'm/oy",
      "remote_friendly": true,
      "growth_prospects": "Yuqori o'sish istiqboli"
    }
  ]
}

Faqat JSON qaytaring.`;

  const result = await callDiscoveryChat([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: 'Tahlil natijalarini bering' },
  ]);

  const parsed = parseJsonBlock(result.content) as AssessmentResults | null;
  if (!parsed || !Array.isArray(parsed.career_paths) || parsed.career_paths.length === 0) {
    throw new AiUnavailableError('Assessment analysis returned no parseable result');
  }
  return parsed;
}

/** Extract and parse the first JSON value from a model response. */
function parseJsonBlock(content: string): unknown {
  // Try a direct parse first.
  try {
    return JSON.parse(content);
  } catch {
    // Fall through to extracting an embedded array/object.
  }
  const match = content.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}
