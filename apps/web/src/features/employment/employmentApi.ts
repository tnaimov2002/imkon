/**
 * employmentApi.ts — Centralized API for the Employment module.
 *
 * Data access is standardized on the sanctioned public bridge into the
 * `employment` schema:
 *   - Reads:  the security_invoker, RLS-scoped `emp_*` views and the public
 *             RPCs `list_vacancies` / `get_vacancy` / `get_my_applications`.
 *   - Writes: the `emp_*` views (INSTEAD OF triggers / updatable views) and the
 *             `apply_to_vacancy` RPC.
 *
 * No dual-schema fallback, no fabricated AI output, and no synthesized
 * accessibility-suitability claims. All accessibility data is rendered only
 * from real vacancy fields; when absent we show an honest empty state.
 */
import { supabase } from '@/lib/supabase';

// Untyped escape hatch for the emp_* views / RPCs that are not in the generated
// public-schema types. This is the established pattern (see lib/supabase.ts's
// supabaseAny); we derive it from the same client so storage/auth/rpc share one
// session.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

const CV_BUCKET = 'cv-files';
const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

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
  benefits?: string[];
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

export interface CvProfile {
  id: string;
  user_id: string;
  full_name?: string | null;
  headline?: string | null;
  summary_md?: string | null;
  skills?: string[] | null;
  preferred_work_arrangement?: string[] | null;
  expected_salary_min_uzs?: number | null;
  cv_pdf_url?: string | null;
  updated_at?: string | null;
  is_active?: boolean | null;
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

/** Standard result envelope so callers can distinguish error from empty. */
export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

function errMsg(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === 'string') return e;
  return 'unknown_error';
}

// ─── Employment Status ──────────────────────────────────

/**
 * Aggregates the returning-visitor stats from the real emp_* bridge.
 * Surfaces errors instead of silently swallowing them so the UI can show an
 * honest error state.
 */
export async function getEmploymentStatus(): Promise<ApiResult<EmploymentStatus>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return {
      data: { has_assessment: false, cv_count: 0, application_count: 0, active_applications: 0 },
      error: null,
    };
  }

  try {
    const [assessmentRes, cvRes, appRes] = await Promise.all([
      db.from('emp_skills_assessments')
        .select('*')
        .in('status', ['analysis_complete', 'discovery_completed'])
        .order('created_at', { ascending: false })
        .limit(1),
      db.from('emp_cv_profiles').select('id'),
      db.rpc('get_my_applications'),
    ]);

    const firstError = assessmentRes.error || cvRes.error || appRes.error;
    if (firstError) return { data: null, error: firstError.message };

    const assessment = assessmentRes.data?.[0];
    const apps: { status?: string }[] = Array.isArray(appRes.data) ? appRes.data : [];
    const activeStatuses = ['submitted', 'reviewed', 'interview_scheduled', 'offered'];

    return {
      data: {
        has_assessment: !!assessment,
        assessment_date: assessment?.completed_at ?? assessment?.created_at,
        assessment_results: assessment
          ? {
              specialization: assessment.specialization,
              experience_years: assessment.experience_years,
              technical_skills: assessment.technical_skills,
              soft_skills: assessment.soft_skills,
              languages: assessment.languages,
              work_preferences: assessment.work_preferences,
              accommodations: assessment.accommodations,
              goals: assessment.goals,
            }
          : undefined,
        cv_count: cvRes.data?.length ?? 0,
        application_count: apps.length,
        active_applications: apps.filter((a) => a.status && activeStatuses.includes(a.status)).length,
      },
      error: null,
    };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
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

/**
 * Lists open vacancies from the sanctioned `emp_vacancies_full` view
 * (security_invoker + RLS-scoped). The view exposes every column the catalog
 * filters need, so no public.vacancies fallback or column drift mapping is
 * required. Accessibility fields are returned verbatim — never synthesized.
 */
export async function listVacancies(filters: VacancyFilters = {}): Promise<ApiResult<Vacancy[]>> {
  try {
    let query = db
      .from('emp_vacancies_full')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(filters.limit ?? 30);

    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit ?? 30) - 1);
    }
    if (filters.work_arrangement) query = query.eq('work_arrangement', filters.work_arrangement);
    if (filters.employment_type) query = query.eq('employment_type', filters.employment_type);
    if (filters.experience_level) query = query.eq('experience_level', filters.experience_level);
    if (filters.industry) query = query.eq('industry', filters.industry);
    if (filters.specialization) query = query.eq('specialization', filters.specialization);
    if (filters.salary_min) query = query.gte('salary_min_uzs', filters.salary_min);
    if (filters.search) query = query.ilike('title', `%${filters.search}%`);
    // "PWD-friendly" filter = vacancies that declare at least one suitable
    // disability type (real data only).
    if (filters.pwd_friendly) query = query.not('suitable_for_disabilities', 'is', null);

    const { data, error } = await query;
    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as Vacancy[], error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

/** Single vacancy by id via the public get_vacancy RPC (jsonb). */
export async function getVacancyById(id: string): Promise<ApiResult<Vacancy>> {
  try {
    const { data, error } = await db.rpc('get_vacancy', { p_id: id });
    if (error) return { data: null, error: error.message };
    return { data: (data ?? null) as Vacancy | null, error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

/** Single vacancy by slug via the emp_vacancies_full view. */
export async function getVacancy(slug: string): Promise<Vacancy | null> {
  const { data } = await db.from('emp_vacancies_full').select('*').eq('slug', slug).maybeSingle();
  return (data ?? null) as Vacancy | null;
}

export async function getOrgVacancies(orgId: string): Promise<Vacancy[]> {
  const { data } = await db
    .from('emp_vacancies_full')
    .select('*')
    .eq('organization_id', orgId)
    .eq('status', 'open')
    .order('created_at', { ascending: false });
  return (data ?? []) as Vacancy[];
}

// ─── Organizations (real emp_* views) ──────────────────

export async function getOrganization(slug: string): Promise<Organization | null> {
  const { data } = await db.from('emp_organizations').select('*').eq('slug', slug).maybeSingle();
  return (data ?? null) as Organization | null;
}

export async function getOrganizationLeadership(orgId: string): Promise<LeadershipMember[]> {
  const { data } = await db
    .from('emp_leadership')
    .select('*')
    .eq('organization_id', orgId)
    .order('sort_order');
  return (data ?? []) as LeadershipMember[];
}

export async function getOrganizationTestimonials(orgId: string): Promise<Testimonial[]> {
  const { data } = await db.from('emp_testimonials').select('*').eq('organization_id', orgId);
  return (data ?? []) as Testimonial[];
}

// ─── Skills Assessment ──────────────────────────────────

/**
 * Creates or updates a skills assessment through the emp_skills_assessments
 * view (INSERT / UPDATE INSTEAD OF triggers). Errors are returned so callers
 * can surface them.
 */
export async function saveSkillsAssessment(params: {
  assessmentId?: string | undefined;
  discoveryData?: Record<string, unknown> | undefined;
  status?: string | undefined;
  specialization?: string | undefined;
}): Promise<ApiResult<{ id: string }>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'not_authenticated' };

  try {
    if (params.assessmentId) {
      const updateData: Record<string, unknown> = {};
      if (params.discoveryData) updateData.discovery_data = params.discoveryData;
      if (params.status) updateData.status = params.status;
      if (params.specialization) updateData.specialization = params.specialization;
      if (params.status === 'skipped' || params.status === 'abandoned') {
        updateData.skipped_at = new Date().toISOString();
      }
      if (params.status === 'analysis_complete') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await db
        .from('emp_skills_assessments')
        .update(updateData)
        .eq('id', params.assessmentId);
      if (error) return { data: null, error: error.message };
      return { data: { id: params.assessmentId }, error: null };
    }

    // RLS on employment.skills_assessments checks auth.uid() = user_id, and the
    // INSTEAD OF trigger passes user_id through verbatim, so we must supply the
    // auth user id explicitly.
    const { data, error } = await db
      .from('emp_skills_assessments')
      .insert({
        user_id: user.id,
        status: params.status ?? 'discovery_in_progress',
        discovery_data: params.discoveryData ?? {},
      })
      .select('id')
      .single();

    if (error) return { data: null, error: error.message };
    return { data: { id: data.id }, error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

// ─── AI Chat (ai-employment-chat Edge Function) ─────────

export interface ChatReply {
  /** AI reply text. Null when the model is unavailable. */
  content: string | null;
  /** True only when a genuine model response was returned. */
  available: boolean;
  /** Crisis-safety redirect produced by the function. */
  isCrisis: boolean;
  /** Honest error message when the call failed. */
  error: string | null;
}

/**
 * Invokes the deployed `ai-employment-chat` Edge Function. There is NO scripted
 * client-side fabrication: when the function is unreachable or returns no
 * usable reply, `available` is false and the UI shows an honest unavailable
 * state. The legacy `ai-employment-discovery-chat` function is feature-detected
 * (best-effort) and only used if it responds — otherwise we degrade honestly.
 */
export async function callSkillsDiscoveryChat(
  messages: { role: string; content: string }[],
): Promise<ChatReply> {
  const lastUser = messages.filter((m) => m.role === 'user').pop();
  const history = messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content }));

  try {
    const { data, error } = await supabase.functions.invoke('ai-employment-chat', {
      body: { message: lastUser?.content ?? '', history },
    });

    if (!error && data?.reply) {
      return {
        content: data.reply as string,
        available: true,
        isCrisis: data.is_crisis === true,
        error: null,
      };
    }

    // Best-effort feature-detect of the legacy function. If it is not deployed
    // the invoke errors and we fall through to the honest unavailable state.
    const legacy = await supabase.functions.invoke('ai-employment-discovery-chat', {
      body: { messages },
    });
    const legacyReply =
      (legacy.data?.reply as string | undefined) ??
      (legacy.data?.content as string | undefined) ??
      (legacy.data?.message as string | undefined);
    if (!legacy.error && legacyReply) {
      return { content: legacyReply, available: true, isCrisis: false, error: null };
    }

    return { content: null, available: false, isCrisis: false, error: error?.message ?? 'unavailable' };
  } catch (e) {
    return { content: null, available: false, isCrisis: false, error: errMsg(e) };
  }
}

// ─── Applications ──────────────────────────────────────

export type ApplyOutcome = 'applied' | 'already_applied' | 'error';

export interface ApplyResult {
  outcome: ApplyOutcome;
  applicationId?: string | undefined;
  error: string | null;
}

/** Applies to a vacancy via the apply_to_vacancy RPC. */
export async function applyToVacancy(vacancyId: string, coverLetter: string | null): Promise<ApplyResult> {
  try {
    const { data, error } = await db.rpc('apply_to_vacancy', {
      p_vacancy_id: vacancyId,
      p_cover_letter: coverLetter || null,
    });
    if (error) return { outcome: 'error', error: error.message };

    const status = (data as { status?: string; application_id?: string } | null)?.status;
    if (status === 'applied') {
      return {
        outcome: 'applied',
        applicationId: (data as { application_id?: string }).application_id,
        error: null,
      };
    }
    if (status === 'already_applied') return { outcome: 'already_applied', error: null };
    return { outcome: 'error', error: 'unexpected_response' };
  } catch (e) {
    return { outcome: 'error', error: errMsg(e) };
  }
}

export async function getMyApplications(): Promise<ApiResult<unknown[]>> {
  try {
    const { data, error } = await db.rpc('get_my_applications');
    if (error) return { data: null, error: error.message };
    return { data: Array.isArray(data) ? data : [], error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

// ─── Saved Items ──────────────────────────────────────

/**
 * Toggles a saved vacancy through the emp_saved_items view
 * (INSERT / DELETE INSTEAD OF triggers). Returns the new saved state and any
 * error so the caller can revert an optimistic toggle and toast on failure.
 */
export async function toggleSaveVacancy(vacancyId: string): Promise<ApiResult<boolean>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'not_authenticated' };

  try {
    const { data: existing, error: selError } = await db
      .from('emp_saved_items')
      .select('id')
      .eq('user_id', user.id)
      .eq('item_type', 'vacancy')
      .eq('item_id', vacancyId)
      .maybeSingle();
    if (selError) return { data: null, error: selError.message };

    if (existing) {
      const { error } = await db.from('emp_saved_items').delete().eq('id', existing.id);
      if (error) return { data: null, error: error.message };
      return { data: false, error: null };
    }

    // RLS on employment.saved_items checks auth.uid() = user_id and the INSTEAD
    // OF trigger passes user_id through, so we supply the auth user id.
    const { error } = await db.from('emp_saved_items').insert({
      user_id: user.id,
      item_type: 'vacancy',
      item_id: vacancyId,
    });
    if (error) return { data: null, error: error.message };
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

export async function getSavedVacancyIds(): Promise<ApiResult<string[]>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], error: null };
  try {
    const { data, error } = await db
      .from('emp_saved_items')
      .select('item_id')
      .eq('user_id', user.id)
      .eq('item_type', 'vacancy');
    if (error) return { data: null, error: error.message };
    return { data: (data ?? []).map((d: { item_id: string }) => d.item_id), error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

// ─── CV Profile ───────────────────────────────────────

/** Loads the current user's active CV profile (most recent). */
export async function getCvProfile(): Promise<ApiResult<CvProfile | null>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'not_authenticated' };
  try {
    const { data, error } = await db
      .from('emp_cv_profiles')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    return { data: (data ?? null) as CvProfile | null, error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

/**
 * Creates or updates the user's CV profile through the updatable
 * emp_cv_profiles view. When `id` is provided we update; otherwise we insert.
 */
export async function saveCvProfile(params: {
  id?: string | undefined;
  full_name?: string | undefined;
  headline?: string | undefined;
  summary_md?: string | undefined;
  skills?: string[] | undefined;
  cv_pdf_url?: string | undefined;
}): Promise<ApiResult<{ id: string }>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'not_authenticated' };

  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (params.full_name !== undefined) row.full_name = params.full_name;
  if (params.headline !== undefined) row.headline = params.headline;
  if (params.summary_md !== undefined) row.summary_md = params.summary_md;
  if (params.skills !== undefined) row.skills = params.skills;
  if (params.cv_pdf_url !== undefined) row.cv_pdf_url = params.cv_pdf_url;

  try {
    if (params.id) {
      const { error } = await db.from('emp_cv_profiles').update(row).eq('id', params.id);
      if (error) return { data: null, error: error.message };
      return { data: { id: params.id }, error: null };
    }

    const { data, error } = await db
      .from('emp_cv_profiles')
      .insert({ ...row, is_active: true })
      .select('id')
      .single();
    if (error) return { data: null, error: error.message };
    return { data: { id: data.id }, error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

/**
 * Uploads a CV file to the private `cv-files` bucket under the user's own
 * folder (RLS own-folder pattern) and returns a time-limited signed URL.
 */
export async function uploadCvFile(file: File): Promise<ApiResult<{ path: string; signedUrl: string | null }>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'not_authenticated' };

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${user.id}/${Date.now()}-${safeName}`;

  try {
    const { error: uploadError } = await db.storage
      .from(CV_BUCKET)
      .upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) return { data: null, error: uploadError.message };

    const { data: signed } = await db.storage
      .from(CV_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

    return { data: { path, signedUrl: signed?.signedUrl ?? null }, error: null };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

/** Returns a fresh signed URL for a stored CV file path. */
export async function getCvSignedUrl(path: string): Promise<ApiResult<string>> {
  try {
    const cleanPath = path.replace(/^cv-files\//, '');
    const { data, error } = await db.storage
      .from(CV_BUCKET)
      .createSignedUrl(cleanPath, SIGNED_URL_TTL_SECONDS);
    if (error) return { data: null, error: error.message };
    return { data: data?.signedUrl ?? null, error: data?.signedUrl ? null : 'no_url' };
  } catch (e) {
    return { data: null, error: errMsg(e) };
  }
}

// ─── Salary formatting (locale-aware) ──────────────────

/**
 * Formats a UZS salary range. The "negotiable" label is passed in by the
 * caller so the string is localized via i18n at the component layer rather than
 * shipping a hardcoded locale string from the data module.
 */
export function formatSalary(
  min: number | null,
  max: number | null,
  negotiableLabel = 'Kelishiladi',
): string {
  if (!min && !max) return negotiableLabel;
  const fmt = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} mln`;
    return `${(n / 1_000).toFixed(0)}K`;
  };
  if (min && max) return `${fmt(min)}–${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `${fmt(max!)}`;
}

// Enum keys for labels. The human-readable text lives in i18n
// (employment.work_arrangement / employment_type / disability) so the catalog
// is fully localized. Icons stay here as they are language-independent.
export const WORK_ARRANGEMENT_ICONS: Record<string, string> = {
  remote: '🏠',
  hybrid: '🔄',
  onsite: '🏢',
};

export const WORK_ARRANGEMENT_KEYS = ['remote', 'hybrid', 'onsite'] as const;
export const EMPLOYMENT_TYPE_KEYS = ['full_time', 'part_time', 'contract', 'freelance', 'internship'] as const;
export const DISABILITY_KEYS = ['visual', 'hearing', 'motor', 'cognitive', 'speech'] as const;

/**
 * @deprecated Components now resolve labels via i18n (useTranslation('employment')).
 * These maps are retained as a backward-compatible fallback only. The icons in
 * WORK_LABELS remain language-independent.
 */
export const WORK_LABELS: Record<string, { uz: string; icon: string }> = {
  remote: { uz: 'Masofaviy', icon: '🏠' },
  hybrid: { uz: 'Aralash', icon: '🔄' },
  onsite: { uz: 'Ofisda', icon: '🏢' },
};

/** @deprecated Use i18n employment.employment_type.* — kept for back-compat. */
export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  full_time: "To'liq",
  part_time: 'Yarim',
  contract: 'Shartnoma',
  freelance: 'Frilanser',
  internship: 'Amaliyot',
};

/** @deprecated Use i18n employment.disability.* — kept for back-compat. */
export const DISABILITY_LABELS: Record<string, string> = {
  visual: "Ko'rish",
  hearing: 'Eshitish',
  motor: 'Harakat',
  cognitive: 'Bilish',
  speech: "So'zlash",
};
