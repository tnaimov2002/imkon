/**
 * educationApi.ts — Centralized API service for the Education module.
 * Wraps all Supabase RPC calls for the education feature.
 */
import { supabase, supabaseAny } from '@/lib/supabase';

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
  rating: number;
  review_count: number;
  student_count?: number;
  founded_year?: number;
  formats?: string[];
  free_for_pwd: boolean;
  accessibility_score?: number;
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
  rating: number;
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

// ─── API Functions ──────────────────────────────────────

/** Check user's education module status */
export async function getEducationStatus(): Promise<EducationStatus> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.rpc as any)('get_education_status');
    if (!error && data) return data as EducationStatus;
  } catch { /* RPC not available */ }
  return { has_assessment: false, enrolled_count: 0 };
}

/** Save or update interest assessment */
export async function saveAssessment(params: {
  assessmentId?: string;
  discoveryData?: Record<string, unknown>;
  quizData?: Record<string, unknown>;
  assessmentResults?: Record<string, unknown>;
  recommendedInstitutionIds?: string[];
  recommendedCourseIds?: string[];
  status?: string;
}): Promise<{ id: string; status: string }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('save_interest_assessment', {
    p_assessment_id: params.assessmentId ?? null,
    p_discovery_data: params.discoveryData ?? null,
    p_quiz_data: params.quizData ?? null,
    p_assessment_results: params.assessmentResults ?? null,
    p_recommended_institution_ids: params.recommendedInstitutionIds ?? null,
    p_recommended_course_ids: params.recommendedCourseIds ?? null,
    p_status: params.status ?? 'in_progress',
  });
  if (error) throw error;
  return data;
}

/** List institutions with filters */
export async function listInstitutions(params?: {
  type?: string;
  city?: string;
  freeForPwd?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<Institution[]> {
  // Try RPC first (rich response with computed fields)
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.rpc as any)('list_institutions', {
      p_type: params?.type ?? null,
      p_city: params?.city ?? null,
      p_free_for_pwd: params?.freeForPwd ?? null,
      p_search: params?.search ?? null,
      p_limit: params?.limit ?? 20,
      p_offset: params?.offset ?? 0,
    });
    if (!error && data && data.length > 0) return data as Institution[];
  } catch { /* RPC doesn't exist, fall through */ }

  // Fallback: query the public.institutions table directly
  console.info('[Education] Falling back to public.institutions table');
  let query = supabaseAny.from('institutions').select('*')
    .order('rating', { ascending: false })
    .limit(params?.limit ?? 20);

  if (params?.type) query = query.eq('type', params.type);
  if (params?.city) query = query.eq('city', params.city);
  if (params?.freeForPwd) query = query.eq('is_accessible', true);
  if (params?.search) query = query.ilike('name', `%${params.search}%`);

  const { data: fallbackData, error: fallbackError } = await query;
  if (fallbackError) { console.error('listInstitutions error:', fallbackError); return []; }

  // Map to Institution interface
  return (fallbackData ?? []).map((inst: Record<string, unknown>) => ({
    id: inst.id as string,
    name_uz: inst.name as string,
    slug: (inst.id as string).slice(0, 8),
    type: inst.type as string ?? 'center',
    city: inst.city as string,
    region: inst.region as string,
    rating: inst.rating as number ?? 0,
    review_count: 0,
    free_for_pwd: inst.is_accessible as boolean ?? false,
    accessibility_score: (inst.is_accessible as boolean) ? 80 : 0,
    website: inst.website as string,
    specializations: [],
    formats: [],
  })) as Institution[];
}

/** Get full institution detail by slug */
export async function getInstitutionBySlug(slug: string): Promise<InstitutionDetail | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_institution_by_slug', { p_slug: slug });
  if (error) throw error;
  return data as InstitutionDetail | null;
}

/** Save a quiz response */
export async function saveQuizResponse(params: {
  assessmentId: string;
  questionId: string;
  questionText: Record<string, unknown>;
  answerValue: Record<string, unknown>;
}): Promise<{ id: string }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('save_quiz_response', {
    p_assessment_id: params.assessmentId,
    p_question_id: params.questionId,
    p_question_text: params.questionText,
    p_answer_value: params.answerValue,
  });
  if (error) throw error;
  return data;
}

/** Toggle bookmark */
export async function toggleBookmark(itemType: string, itemId: string): Promise<{ saved: boolean }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('toggle_education_bookmark', {
    p_item_type: itemType,
    p_item_id: itemId,
  });
  if (error) throw error;
  return data;
}

/** Get recommended institutions by IDs */
export async function getRecommendedInstitutions(ids: string[]): Promise<Institution[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)('get_recommended_institutions', { p_ids: ids });
  if (error) throw error;
  return (data ?? []) as Institution[];
}

/** Call AI chat for education discovery */
export async function callDiscoveryChat(
  messages: Array<{ role: string; content: string }>,
  userId?: string
): Promise<{ content: string; provider: string }> {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      messages,
      context: 'education',
      max_tokens: 1024,
      temperature: 0.7,
      user_id: userId,
    }),
  });

  if (!response.ok) throw new Error(`AI chat failed: ${response.status}`);
  return response.json();
}

/** Call AI to generate quiz questions */
export async function generateQuiz(
  discoveryData: Record<string, unknown>
): Promise<QuizQuestion[]> {
  const systemPrompt = `Sen IMKON AI — ta'lim yo'nalishini aniqlash uchun test savollari yaratuvchisi.
Foydalanuvchi haqidagi quyidagi ma'lumotlar asosida 8-10 ta savoldan iborat test yaratib ber.

Foydalanuvchi ma'lumotlari:
${JSON.stringify(discoveryData)}

Savol turlari: scenario, preference, skill_interest
Har bir savol 3-5 javob variantiga ega bo'lsin.
Javobni quyidagi JSON formatida qaytaring:
[{"id":"q1","type":"scenario","text":"Savol matni","options":[{"id":"q1a","text":"Javob varinti"},...]},...]

Faqat JSON qaytaring, boshqa hech narsa yoq.`;

  const result = await callDiscoveryChat([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: 'Test savollarini yarating' },
  ]);

  try {
    const parsed = JSON.parse(result.content);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return getDefaultQuizQuestions();
  }
}

/** Call AI to analyze assessment and generate career paths */
export async function analyzeAssessment(
  discoveryData: Record<string, unknown>,
  quizData: Record<string, unknown>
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

  try {
    return JSON.parse(result.content) as AssessmentResults;
  } catch {
    return getDefaultAssessmentResults();
  }
}

// ─── Fallback Data ──────────────────────────────────────

function getDefaultQuizQuestions(): QuizQuestion[] {
  return [
    { id: 'q1', type: 'scenario', text: 'Sizga 3 ta vazifa beriladi. Qaysi birini birinchi qilgan bo\'lar edingiz?',
      options: [
        { id: 'q1a', text: 'Yangi vosita o\'rganish va uni sinash' },
        { id: 'q1b', text: 'Boshqalarga yordam berish' },
        { id: 'q1c', text: 'Go\'zal narsa yaratish' },
        { id: 'q1d', text: 'Muammo yechish' },
      ]},
    { id: 'q2', type: 'preference', text: 'Sizga qaysi ish muhiti yoqadi?',
      options: [
        { id: 'q2a', text: 'Uyda, o\'z vaqtim bo\'yicha' },
        { id: 'q2b', text: 'Kichik qulay ofisda' },
        { id: 'q2c', text: 'Ijodiy muhitda, turli odamlar bilan' },
        { id: 'q2d', text: 'Onlayn, butun dunyo bilan' },
      ]},
    { id: 'q3', type: 'scenario', text: 'Bo\'sh vaqtingizda nimani qilishni yoqtirasiz?',
      options: [
        { id: 'q3a', text: 'Kitob o\'qish yoki videolar ko\'rish' },
        { id: 'q3b', text: 'Do\'stlar bilan muloqot' },
        { id: 'q3c', text: 'Biror yangi narsa yaratish' },
        { id: 'q3d', text: 'O\'yin o\'ynash yoki sport bilan shug\'ullanish' },
      ]},
    { id: 'q4', type: 'preference', text: 'Quyidagi kasblardan qaysi biri sizga yoqadi?',
      options: [
        { id: 'q4a', text: 'Dasturchi — veb sayt va ilovalar yaratish' },
        { id: 'q4b', text: 'Dizayner — chiroyli narsalar yaratish' },
        { id: 'q4c', text: 'O\'qituvchi — boshqalarga o\'rgatish' },
        { id: 'q4d', text: 'Tadbirkor — o\'z biznesini yuritish' },
      ]},
    { id: 'q5', type: 'skill_interest', text: 'Quyidagilardan qaysi biri sizni qiziqtiradi?',
      options: [
        { id: 'q5a', text: 'Kompyuter va texnologiyalar' },
        { id: 'q5b', text: 'San\'at va dizayn' },
        { id: 'q5c', text: 'Tillar va muloqot' },
        { id: 'q5d', text: 'Biznes va moliya' },
        { id: 'q5e', text: 'Hunarmandchilik va qo\'l mehnati' },
      ]},
    { id: 'q6', type: 'preference', text: 'O\'rganishda qaysi usulni afzal ko\'rasiz?',
      options: [
        { id: 'q6a', text: 'Video darslar ko\'rib o\'rganish' },
        { id: 'q6b', text: 'Amaliy mashqlar bilan o\'rganish' },
        { id: 'q6c', text: 'Kitob va matnlar o\'qib o\'rganish' },
        { id: 'q6d', text: 'Ustoz bilan individual mashg\'ulot' },
      ]},
    { id: 'q7', type: 'scenario', text: 'Sizga eng muhim nima?',
      options: [
        { id: 'q7a', text: 'Moliyaviy barqarorlik va yaxshi maosh' },
        { id: 'q7b', text: 'Ijtimoiy ta\'sir va boshqalarga yordam' },
        { id: 'q7c', text: 'Ijodiy erkinlik va o\'z-o\'zini ifodalash' },
        { id: 'q7d', text: 'O\'rganish va professional o\'sish' },
      ]},
    { id: 'q8', type: 'preference', text: 'Ta\'lim shakli:',
      options: [
        { id: 'q8a', text: 'Onlayn — uydan o\'rganish' },
        { id: 'q8b', text: 'Offline — o\'quv maskanida' },
        { id: 'q8c', text: 'Aralash — ikkalasi ham' },
      ]},
  ];
}

function getDefaultAssessmentResults(): AssessmentResults {
  return {
    summary: 'Siz texnologiya va ijodiy ishlarni yaxshi ko\'radigan, mustaqil va maqsadli insonsiz. Onlayn ta\'lim orqali yangi ko\'nikmalarni o\'zlashtirishga tayyor ekanligingiz ko\'rinadi.',
    career_paths: [
      {
        title: 'Veb-dasturchi (Frontend)',
        match_percentage: 85,
        explanation: 'Siz texnologiya va ijodiy ishlarni birlashtirishni yaxshi ko\'rasiz. Frontend dasturlash sizga mos keladi, chunki u vizual natijalarni tezda ko\'rish imkonini beradi.',
        required_skills: ['HTML/CSS', 'JavaScript', 'React', 'Git', 'Responsive dizayn'],
        salary_range: '5-15 mln so\'m/oy',
        remote_friendly: true,
        growth_prospects: 'IT sohasida tallab juda yuqori va doimiy o\'sib bormoqda',
      },
      {
        title: 'Grafik dizayner',
        match_percentage: 78,
        explanation: 'Ijodiy qobiliyatingiz va vizual fikrlashingiz grafik dizayn sohasida katta imkoniyatlar ochadi.',
        required_skills: ['Figma', 'Adobe Photoshop', 'Rang nazariyasi', 'Tipografiya', 'Brending'],
        salary_range: '3-10 mln so\'m/oy',
        remote_friendly: true,
        growth_prospects: 'Raqamli marketing o\'sishi bilan dizayn talabi kuchaymoqda',
      },
      {
        title: 'SMM mutaxassisi',
        match_percentage: 72,
        explanation: 'Muloqot qobiliyatingiz va ijodiy yondashuvingiz ijtimoiy tarmoqlar marketingida samarali bo\'ladi.',
        required_skills: ['Kontnt yaratish', 'Analitika', 'Kopiraytning', 'Canva', 'Reklama boshqaruvi'],
        salary_range: '3-8 mln so\'m/oy',
        remote_friendly: true,
        growth_prospects: 'Har bir biznesga SMM kerak — tallab barqaror o\'sishda',
      },
    ],
  };
}
