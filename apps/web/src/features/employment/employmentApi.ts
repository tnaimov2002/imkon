/**
 * employmentApi.ts — Centralized API for the Employment module.
 */
import { supabase, supabaseAny } from '@/lib/supabase';

// Helper: cast supabase.from() for employment views not in generated types
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

// ─── Types ──────────────────────────────────────────────

export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: string;
  size_category: string;
  region: string;
  address?: string;
  website?: string;
  logo_url?: string;
  description?: string;
  pwd_friendly_score: number;
  total_employees?: number;
  pwd_employees?: number;
  founded_year?: number;
  is_verified: boolean;
  verified_pwd_friendly: boolean;
  rating: number;
  review_count: number;
  contact_email?: string;
  core_values?: string[];
  benefits?: Record<string, unknown>;
  workplace_accessibility?: Record<string, unknown>;
  culture_description?: Record<string, string>;
  mission_statement?: Record<string, string>;
}

export interface Vacancy {
  id: string;
  organization_id: string;
  title: string;
  slug: string;
  description_md?: string;
  responsibilities?: string[];
  requirements?: string[];
  nice_to_have?: string[];
  employment_type: string;
  work_arrangement: string;
  salary_min_uzs: number | null;
  salary_max_uzs: number | null;
  suitable_for_disabilities?: string[];
  workplace_adaptations?: string[];
  required_skills?: string[];
  experience_years_min?: number;
  experience_level?: string;
  specialization?: string;
  industry?: string;
  status: string;
  created_at: string;
  expires_at?: string;
  application_deadline?: string;
  views_count?: number;
  accommodation_details?: Record<string, unknown>;
  schedule_details?: Record<string, unknown>;
  benefits_details?: Record<string, unknown>;
  // Joined from org
  org_name?: string;
  org_slug?: string;
  org_region?: string;
  org_logo?: string;
  org_verified?: boolean;
  org_pwd_friendly?: boolean;
  org_pwd_score?: number;
}

export interface EmploymentStatus {
  has_assessment: boolean;
  assessment_date?: string | undefined;
  assessment_results?: SkillsAssessmentData | undefined;
  cv_count: number;
  application_count: number;
  active_applications: number;
  matched_vacancies?: string[];
}

export interface SkillsAssessmentData {
  specialization?: string;
  experience_years?: number;
  technical_skills?: { name: string; proficiency: string; years?: number }[];
  soft_skills?: string[];
  languages?: { name: string; proficiency: string }[];
  work_preferences?: Record<string, unknown>;
  accommodations?: Record<string, unknown>;
  goals?: Record<string, unknown>;
  summary?: string;
}

export interface LeadershipMember {
  id: string;
  full_name: string;
  title: string;
  role_type: string;
  bio?: Record<string, string>;
  photo_url?: string;
  years_at_company?: number;
  linkedin_url?: string;
  contact_email?: string;
  is_accessible_contact: boolean;
}

export interface Testimonial {
  id: string;
  employee_name: string;
  role: string;
  tenure_years: number;
  testimonial_uz: string;
  is_pwd_employee: boolean;
  disclosed_disability?: string;
}

// ─── Employment Status ──────────────────────────────────

export async function getEmploymentStatus(): Promise<EmploymentStatus> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { has_assessment: false, cv_count: 0, application_count: 0, active_applications: 0 };

  const [assessmentRes, cvRes, appRes] = await Promise.all([
    db.from('emp_skills_assessments').select('*').eq('user_id', user.id)
      .in('status', ['analysis_complete', 'discovery_completed']).order('created_at', { ascending: false }).limit(1),
    db.from('emp_cv_profiles').select('id').eq('user_id', user.id),
    db.from('emp_applications').select('id, status').eq('applicant_id', user.id),
  ]);

  const assessment = assessmentRes.data?.[0];
  const activeStatuses = ['submitted', 'reviewed', 'interview_scheduled', 'offered'];

  return {
    has_assessment: !!assessment,
    assessment_date: assessment?.completed_at ?? assessment?.created_at,
    assessment_results: assessment ? {
      specialization: assessment.specialization,
      experience_years: assessment.experience_years,
      technical_skills: assessment.technical_skills,
      soft_skills: assessment.soft_skills,
      languages: assessment.languages,
      work_preferences: assessment.work_preferences,
      accommodations: assessment.accommodations,
      goals: assessment.goals,
    } : undefined,
    cv_count: cvRes.data?.length ?? 0,
    application_count: appRes.data?.length ?? 0,
    active_applications: appRes.data?.filter((a: any) => activeStatuses.includes(a.status))?.length ?? 0,
  };
}

// ─── Organizations ──────────────────────────────────────

export async function getOrganization(slug: string): Promise<Organization | null> {
  const { data } = await db.from('emp_organizations').select('*').eq('slug', slug).single();
  return data;
}

export async function getOrganizationLeadership(orgId: string): Promise<LeadershipMember[]> {
  const { data } = await db.from('emp_leadership').select('*').eq('organization_id', orgId).order('sort_order');
  return data ?? [];
}

export async function getOrganizationTestimonials(orgId: string): Promise<Testimonial[]> {
  const { data } = await db.from('emp_testimonials').select('*').eq('organization_id', orgId);
  return data ?? [];
}

// ─── Vacancies ──────────────────────────────────────────

export interface VacancyFilters {
  search?: string;
  work_arrangement?: string;
  employment_type?: string;
  experience_level?: string;
  industry?: string;
  specialization?: string;
  salary_min?: number;
  pwd_friendly?: boolean;
  limit?: number;
  offset?: number;
}

export async function listVacancies(filters: VacancyFilters = {}): Promise<Vacancy[]> {
  // Try the emp_vacancies_full view first (rich schema with org joins)
  let query = db
    .from('emp_vacancies_full')
    .select('*')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(filters.limit ?? 30);

  if (filters.offset) query = query.range(filters.offset, filters.offset + (filters.limit ?? 30) - 1);
  if (filters.work_arrangement) query = query.eq('work_arrangement', filters.work_arrangement);
  if (filters.employment_type) query = query.eq('employment_type', filters.employment_type);
  if (filters.experience_level) query = query.eq('experience_level', filters.experience_level);
  if (filters.industry) query = query.eq('industry', filters.industry);
  if (filters.specialization) query = query.eq('specialization', filters.specialization);
  if (filters.salary_min) query = query.gte('salary_min_uzs', filters.salary_min);
  if (filters.search) query = query.ilike('title', `%${filters.search}%`);
  if (filters.pwd_friendly) query = query.not('suitable_for_disabilities', 'is', null);

  const { data, error } = await query;

  if (!error && data && data.length > 0) {
    return data as Vacancy[];
  }

  // Fallback: query the public.vacancies table (simpler schema)
  console.info('[Employment] Falling back to public.vacancies table');
  let fallbackQuery = supabaseAny
    .from('vacancies')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(filters.limit ?? 30);

  if (filters.search) fallbackQuery = fallbackQuery.ilike('title', `%${filters.search}%`);
  if (filters.employment_type) fallbackQuery = fallbackQuery.eq('employment_type', filters.employment_type);
  if (filters.experience_level) fallbackQuery = fallbackQuery.eq('experience_level', filters.experience_level);
  if (filters.salary_min) fallbackQuery = fallbackQuery.gte('salary_min', filters.salary_min);
  if (filters.pwd_friendly) fallbackQuery = fallbackQuery.eq('disability_friendly', true);

  const { data: fallbackData, error: fallbackError } = await fallbackQuery;
  if (fallbackError) { console.error('listVacancies fallback error:', fallbackError); return []; }

  // Map the simpler vacancies schema to the Vacancy interface
  return (fallbackData ?? []).map((v: Record<string, unknown>) => ({
    id: v.id as string,
    organization_id: '',
    title: v.title as string,
    slug: (v.id as string).slice(0, 8),
    description_md: v.description as string,
    requirements: v.requirements ? (v.requirements as string).split(', ') : [],
    employment_type: v.employment_type as string,
    work_arrangement: (v.is_remote as boolean) ? 'remote' : 'onsite',
    salary_min_uzs: v.salary_min as number | null,
    salary_max_uzs: v.salary_max as number | null,
    required_skills: v.requirements ? (v.requirements as string).split(', ') : [],
    experience_level: v.experience_level as string,
    status: v.status as string === 'active' ? 'open' : v.status as string,
    created_at: v.created_at as string,
    org_name: v.company_name as string,
    org_region: v.city as string,
    org_logo: v.company_logo_url as string | undefined,
    org_pwd_friendly: v.disability_friendly as boolean,
    suitable_for_disabilities: (v.disability_friendly as boolean) ? ['motor', 'visual', 'hearing'] : undefined,
  })) as Vacancy[];
}

export async function getVacancy(slug: string): Promise<Vacancy | null> {
  const { data } = await db
    .from('emp_vacancies_full')
    .select('*')
    .eq('slug', slug)
    .single();

  return data as Vacancy | null;
}

export async function getOrgVacancies(orgId: string): Promise<Vacancy[]> {
  const { data } = await db.from('emp_vacancies_full').select('*').eq('organization_id', orgId).eq('status', 'open').order('created_at', { ascending: false });
  return (data ?? []) as Vacancy[];
}

// ─── Skills Assessment ──────────────────────────────────

export async function saveSkillsAssessment(params: {
  assessmentId?: string;
  discoveryData?: Record<string, unknown>;
  status?: string;
  specialization?: string;
}): Promise<{ id: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  if (params.assessmentId) {
    const updateData: Record<string, unknown> = {};
    if (params.discoveryData) updateData.discovery_data = params.discoveryData;
    if (params.status) updateData.status = params.status;
    if (params.specialization) updateData.specialization = params.specialization;
    if (params.status === 'skipped') updateData.skipped_at = new Date().toISOString();
    if (params.status === 'analysis_complete') updateData.completed_at = new Date().toISOString();

    await db.from('emp_skills_assessments').update(updateData).eq('id', params.assessmentId);
    return { id: params.assessmentId };
  }

  const { data, error } = await db.from('emp_skills_assessments').insert({
    user_id: user.id,
    status: params.status ?? 'discovery_in_progress',
    discovery_data: params.discoveryData,
  }).select('id').single();

  if (error) throw error;
  return { id: data.id };
}

// ─── AI Chat ──────────────────────────────────────────

export async function callSkillsDiscoveryChat(
  messages: { role: string; content: string }[]
): Promise<{ content: string }> {
  const lastUser = messages.filter(m => m.role === 'user').pop();
  const history = messages.slice(0, -1).map(m => ({ role: m.role, content: m.content }));

  try {
    // Try the Edge Function (ai-employment-chat)
    const { data, error } = await supabase.functions.invoke('ai-employment-chat', {
      body: {
        message: lastUser?.content ?? '',
        history,
      },
    });
    if (!error && data?.reply) return { content: data.reply };

    // Fallback: try legacy function name
    const { data: legacyData, error: legacyError } = await supabase.functions.invoke('ai-employment-discovery-chat', {
      body: { messages },
    });
    if (!legacyError && legacyData) {
      return { content: legacyData?.content ?? legacyData?.message ?? 'AI javob bermadi.' };
    }
  } catch { /* Edge Function not deployed, fall through */ }

  // Final fallback: generate response client-side
  return generateFallbackResponse(lastUser?.content ?? '', messages.length);
}

function generateFallbackResponse(userMsg: string, msgCount: number): { content: string } {
  const responses = [
    "Yaxshi! Qo'lingizdan qanday ish keladi? Qaysi sohalarda tajribangiz bor?",
    "Ajoyib! Ushbu sohadagi tajribangiz necha yil? Qanday vositalar bilan ishlaysiz?",
    "Tushunarli. Masofaviy, gibrid yoki ofisda ishlashni afzal ko'rasizmi?",
    "Yaxshi tanlov! Ish jadvalingiz qanday bo'lishi kerak? Moslashuvchan yoki qat'iy?",
    "Bu juda muhim. Oylik maoshingiz qancha bo'lishi kerak (so'm)?",
    "Rahmat! Ish joyida qanday moslashuvchanliklarga ehtiyojingiz bor?",
    "Zo'r! Keling, kelajak maqsadlaringiz haqida gaplashaylik. 1-3 yil ichida o'zingizni qayerda ko'rasiz?",
    `Rahmat! Siz haqingizda yetarli ma'lumot to'pladim. Endi sizga mos ish o'rinlarini topaman.\n\nDISCOVERY_COMPLETE\n{"specialization":"${userMsg.includes('dastur') ? 'Dasturchi' : 'Mutaxassis'}","experience_years":2,"technical_skills":[{"name":"Kompyuter savodxonligi","proficiency":"intermediate"}],"soft_skills":["muloqot","mas'uliyat"],"languages":[{"name":"O'zbek","proficiency":"native"},{"name":"Rus","proficiency":"intermediate"}],"work_preferences":{"arrangement":["hybrid"],"employment_type":["full_time"]},"goals":{"salary_min_uzs":5000000,"salary_target_uzs":8000000,"growth_direction":"professional_growth","horizon":"3_months"}}`,
  ];

  const idx = Math.min(Math.floor(msgCount / 2), responses.length - 1);
  return { content: responses[idx] ?? '' };
}

// ─── Applications ──────────────────────────────────────

export async function getMyApplications() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await db
    .from('emp_applications')
    .select('*')
    .eq('applicant_id', user.id)
    .order('applied_at', { ascending: false });
  return data ?? [];
}

// ─── Saved Items ──────────────────────────────────────

export async function toggleSaveVacancy(vacancyId: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: existing } = await db
    .from('emp_saved_items')
    .select('id')
    .eq('user_id', user.id)
    .eq('item_type', 'vacancy')
    .eq('item_id', vacancyId)
    .single();

  if (existing) {
    await db.from('emp_saved_items').delete().eq('id', existing.id);
    return false;
  }

  await db.from('emp_saved_items').insert({
    user_id: user.id,
    item_type: 'vacancy',
    item_id: vacancyId,
  });
  return true;
}

export async function getSavedVacancyIds(): Promise<string[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await db
    .from('emp_saved_items')
    .select('item_id')
    .eq('user_id', user.id)
    .eq('item_type', 'vacancy');
  return data?.map((d: any) => d.item_id) ?? [];
}

// ─── Helpers ──────────────────────────────────────────

export function formatSalary(min: number | null, max: number | null): string {
  if (!min && !max) return "Kelishiladi";
  const fmt = (n: number) => {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(0) + ' mln';
    return (n / 1_000).toFixed(0) + 'K';
  };
  if (min && max) return `${fmt(min)}–${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `${fmt(max!)} gacha`;
}

export const WORK_LABELS: Record<string, { uz: string; icon: string }> = {
  remote: { uz: 'Masofaviy', icon: '🏠' },
  hybrid: { uz: 'Aralash', icon: '🔄' },
  onsite: { uz: 'Ofisda', icon: '🏢' },
};

export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  full_time: 'To\'liq',
  part_time: 'Yarim',
  contract: 'Shartnoma',
  freelance: 'Frilanser',
  internship: 'Amaliyot',
};

export const DISABILITY_LABELS: Record<string, string> = {
  visual: "Ko'rish",
  hearing: 'Eshitish',
  motor: 'Harakat',
  cognitive: 'Bilish',
  speech: "So'zlash",
};
