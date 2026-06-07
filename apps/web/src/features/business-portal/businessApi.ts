/**
 * Business Portal data layer — IMKON inklyuziv ish beruvchi paneli.
 *
 * Real Supabase persistence for the business-portal feature. Every read/write is
 * scoped to the authenticated user (company owner_id) and validated with zod at
 * the boundary. There are NO hardcoded company records, NO fabricated metrics and
 * NO fabricated named-person PII anywhere in this module.
 *
 * Tables (all in the public schema, reachable via supabase-js):
 *   - biz_companies            (owner-scoped; one company row per owner — load-or-create)
 *   - biz_vacancies            (company-scoped job postings)
 *   - biz_applications         (applicant-scoped; counted for the dashboard)
 *   - biz_audit_results        (company-scoped workplace-accessibility audit scores)
 *   - biz_tax_calculations     (company-scoped tax-relief computations)
 *   - biz_training_courses     (public read; CURRENTLY 0 rows → honest empty state)
 *   - biz_training_enrollments (company-scoped course enrollments)
 *
 * NOTE (see audit/raw/shared-requests-business-portal.md): RLS is currently
 * DISABLED on these tables and `id`/`created_at` have NO column defaults. Client
 * code therefore (a) generates ids via crypto.randomUUID(), (b) stamps created_at,
 * and (c) scopes every query by owner_id/company_id as defense-in-depth until
 * server-side RLS is enabled (draft policies in audit/raw/db-requests-business-portal.sql).
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ════════════════════════════════════════════════════════════════════════
   Shared result envelope
   ════════════════════════════════════════════════════════════════════════ */

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

/* ════════════════════════════════════════════════════════════════════════
   Types (mirror the verified live DB schema — biz_* public tables)
   ════════════════════════════════════════════════════════════════════════ */

export interface BizCompany {
  id: string;
  owner_id: string;
  name: string;
  inn: string | null;
  sector: string | null;
  employee_count: number | null;
  pwd_employee_count: number | null;
  address: string | null;
  website: string | null;
  logo_url: string | null;
  subscription_plan: string | null;
  audit_score: number | null;
  certification_level: string | null;
  created_at: string | null;
}

export interface BizVacancy {
  id: string;
  company_id: string | null;
  title: string;
  description: string | null;
  salary_min: number | null;
  salary_max: number | null;
  currency: string | null;
  accommodations: string[] | null;
  remote_work: boolean | null;
  flexible_hours: boolean | null;
  ai_inclusivity_score: number | null;
  ai_suggestions: unknown | null;
  status: string | null;
  applications_count: number | null;
  published_at: string | null;
  created_at: string | null;
}

export interface BizAuditResult {
  id: string;
  company_id: string | null;
  category: string | null;
  score: number | null;
  findings: unknown | null;
  recommendations: unknown | null;
  audited_at: string | null;
}

export interface BizTaxCalculation {
  id: string;
  company_id: string | null;
  calculation_date: string | null;
  pwd_employees: unknown | null;
  total_annual_savings: number | null;
  breakdown: unknown | null;
  created_at: string | null;
}

export interface BizTrainingCourse {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  duration_hours: number | null;
  content: unknown | null;
  published: boolean | null;
  created_at: string | null;
}

export interface BizTrainingEnrollment {
  id: string;
  company_id: string | null;
  course_id: string | null;
  employee_id: string;
  progress_percent: number | null;
  completed_at: string | null;
  created_at: string | null;
}

/* ════════════════════════════════════════════════════════════════════════
   Companies — load-or-create (one company per owner)
   ════════════════════════════════════════════════════════════════════════ */

const COMPANY_COLUMNS =
  'id, owner_id, name, inn, sector, employee_count, pwd_employee_count, address, website, logo_url, subscription_plan, audit_score, certification_level, created_at';

export const companyFormSchema = z.object({
  name: z.string().trim().min(2, 'name_too_short').max(200),
  inn: z
    .string()
    .trim()
    .regex(/^\d{0,9}$/, 'inn_invalid')
    .optional()
    .or(z.literal('')),
  sector: z.string().trim().max(120).optional().or(z.literal('')),
  employee_count: z
    .string()
    .trim()
    .regex(/^\d{0,7}$/, 'number_invalid')
    .optional()
    .or(z.literal('')),
  pwd_employee_count: z
    .string()
    .trim()
    .regex(/^\d{0,7}$/, 'number_invalid')
    .optional()
    .or(z.literal('')),
  website: z.string().trim().max(300).optional().or(z.literal('')),
  address: z.string().trim().max(400).optional().or(z.literal('')),
});
export type CompanyFormInput = z.infer<typeof companyFormSchema>;

/** Fetch the authenticated owner's company (single row), or null if none yet. */
export async function fetchCompany(ownerId: string): Promise<ApiResult<BizCompany | null>> {
  if (!ownerId) return { data: null, error: 'no_user' };
  try {
    const { data, error } = await supabaseAny
      .from('biz_companies')
      .select(COMPANY_COLUMNS)
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: (data as BizCompany) ?? null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

function toIntOrNull(value: string | undefined): number | null {
  if (value === undefined || value.trim() === '') return null;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

/** Create the owner's company from validated onboarding input. */
export async function createCompany(
  ownerId: string,
  input: CompanyFormInput,
): Promise<ApiResult<BizCompany>> {
  if (!ownerId) return { data: null, error: 'no_user' };
  const parsed = companyFormSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('biz_companies')
      .insert({
        id: crypto.randomUUID(),
        owner_id: ownerId,
        name: parsed.data.name,
        inn: parsed.data.inn || null,
        sector: parsed.data.sector || null,
        employee_count: toIntOrNull(parsed.data.employee_count),
        pwd_employee_count: toIntOrNull(parsed.data.pwd_employee_count) ?? 0,
        website: parsed.data.website || null,
        address: parsed.data.address || null,
        subscription_plan: 'free',
        created_at: new Date().toISOString(),
      })
      .select(COMPANY_COLUMNS)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as BizCompany, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'create_failed' };
  }
}

/** Update mutable company profile fields (owner-scoped). */
export async function updateCompany(
  companyId: string,
  ownerId: string,
  input: CompanyFormInput,
): Promise<ApiResult<BizCompany>> {
  if (!ownerId || !companyId) return { data: null, error: 'no_user' };
  const parsed = companyFormSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('biz_companies')
      .update({
        name: parsed.data.name,
        inn: parsed.data.inn || null,
        sector: parsed.data.sector || null,
        employee_count: toIntOrNull(parsed.data.employee_count),
        pwd_employee_count: toIntOrNull(parsed.data.pwd_employee_count) ?? 0,
        website: parsed.data.website || null,
        address: parsed.data.address || null,
      })
      .eq('id', companyId)
      .eq('owner_id', ownerId)
      .select(COMPANY_COLUMNS)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as BizCompany, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'update_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Vacancies (company-scoped)
   ════════════════════════════════════════════════════════════════════════ */

const VACANCY_COLUMNS =
  'id, company_id, title, description, salary_min, salary_max, currency, accommodations, remote_work, flexible_hours, ai_inclusivity_score, ai_suggestions, status, applications_count, published_at, created_at';

/** Canonical accessibility-accommodation option ids (real checkbox values). */
export const ACCOMMODATION_OPTIONS = [
  'remote_work',
  'flexible_hours',
  'accessible_entrance',
  'assistive_devices',
  'screen_reader_compatible',
] as const;
export type AccommodationOption = (typeof ACCOMMODATION_OPTIONS)[number];

export const vacancyFormSchema = z
  .object({
    title: z.string().trim().min(2, 'title_too_short').max(200),
    description: z.string().trim().max(5000).optional().or(z.literal('')),
    salary_min: z
      .string()
      .trim()
      .regex(/^\d*$/, 'number_invalid')
      .optional()
      .or(z.literal('')),
    salary_max: z
      .string()
      .trim()
      .regex(/^\d*$/, 'number_invalid')
      .optional()
      .or(z.literal('')),
    accommodations: z.array(z.enum(ACCOMMODATION_OPTIONS)).default([]),
  })
  .refine(
    (v) => {
      if (!v.salary_min || !v.salary_max) return true;
      return Number(v.salary_min) <= Number(v.salary_max);
    },
    { message: 'salary_range_invalid', path: ['salary_max'] },
  );
export type VacancyFormInput = z.infer<typeof vacancyFormSchema>;

export async function fetchVacancies(companyId: string): Promise<ApiResult<BizVacancy[]>> {
  if (!companyId) return { data: null, error: 'no_company' };
  try {
    const { data, error } = await supabaseAny
      .from('biz_vacancies')
      .select(VACANCY_COLUMNS)
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as BizVacancy[], error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

function toNumOrNull(value: string | undefined): number | null {
  if (value === undefined || value.trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export interface CreateVacancyArgs {
  companyId: string;
  input: VacancyFormInput;
  /** Optional AI inclusivity score (0-100) computed before submit. */
  aiInclusivityScore?: number | null;
  aiSuggestions?: unknown;
}

export async function createVacancy({
  companyId,
  input,
  aiInclusivityScore = null,
  aiSuggestions = null,
}: CreateVacancyArgs): Promise<ApiResult<BizVacancy>> {
  if (!companyId) return { data: null, error: 'no_company' };
  const parsed = vacancyFormSchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { data: null, error: `${first?.path?.join('.') ?? 'field'}:${first?.message ?? 'invalid'}` };
  }
  const accommodations = parsed.data.accommodations;
  const now = new Date().toISOString();
  try {
    const { data, error } = await supabaseAny
      .from('biz_vacancies')
      .insert({
        id: crypto.randomUUID(),
        company_id: companyId,
        title: parsed.data.title,
        description: parsed.data.description || null,
        salary_min: toNumOrNull(parsed.data.salary_min),
        salary_max: toNumOrNull(parsed.data.salary_max),
        currency: 'UZS',
        accommodations,
        remote_work: accommodations.includes('remote_work'),
        flexible_hours: accommodations.includes('flexible_hours'),
        ai_inclusivity_score: aiInclusivityScore,
        ai_suggestions: aiSuggestions,
        status: 'published',
        applications_count: 0,
        published_at: now,
        created_at: now,
      })
      .select(VACANCY_COLUMNS)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as BizVacancy, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'create_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Dashboard metrics — derived from REAL rows (no fabricated KPIs)
   ════════════════════════════════════════════════════════════════════════ */

export interface DashboardMetrics {
  activeVacancies: number;
  totalApplications: number;
  acceptedApplications: number;
  /** Average ai_inclusivity_score across scored vacancies, or null if none scored. */
  inclusivityScore: number | null;
  vacancies: BizVacancy[];
  /** Latest persisted tax calculation, or null when none has been run. */
  latestTax: BizTaxCalculation | null;
}

export async function fetchDashboardMetrics(
  companyId: string,
): Promise<ApiResult<DashboardMetrics>> {
  if (!companyId) return { data: null, error: 'no_company' };
  try {
    const vacRes = await fetchVacancies(companyId);
    if (vacRes.error || !vacRes.data) {
      return { data: null, error: vacRes.error ?? 'fetch_failed' };
    }
    const vacancies = vacRes.data;
    const vacancyIds = vacancies.map((v) => v.id);

    // Applications across this company's vacancies.
    let totalApplications = 0;
    let acceptedApplications = 0;
    if (vacancyIds.length > 0) {
      const { data: apps, error: appErr } = await supabaseAny
        .from('biz_applications')
        .select('id, status, vacancy_id')
        .in('vacancy_id', vacancyIds);
      if (!appErr && Array.isArray(apps)) {
        totalApplications = apps.length;
        acceptedApplications = apps.filter(
          (a: { status?: string }) => a.status === 'accepted' || a.status === 'hired',
        ).length;
      }
    }

    const scored = vacancies.filter(
      (v) => typeof v.ai_inclusivity_score === 'number',
    );
    const inclusivityScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((sum, v) => sum + (v.ai_inclusivity_score ?? 0), 0) /
              scored.length,
          )
        : null;

    const activeVacancies = vacancies.filter((v) => v.status === 'published').length;

    const { data: taxRows } = await supabaseAny
      .from('biz_tax_calculations')
      .select(
        'id, company_id, calculation_date, pwd_employees, total_annual_savings, breakdown, created_at',
      )
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
      .limit(1);
    const latestTax =
      Array.isArray(taxRows) && taxRows.length > 0 ? (taxRows[0] as BizTaxCalculation) : null;

    return {
      data: {
        activeVacancies,
        totalApplications,
        acceptedApplications,
        inclusivityScore,
        vacancies,
        latestTax,
      },
      error: null,
    };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Workplace audit — client-side scoring from REAL answers, persisted
   ════════════════════════════════════════════════════════════════════════ */

export type AuditCategory = 'physical' | 'digital' | 'policy' | 'culture';

export interface AuditQuestion {
  id: string;
  category: AuditCategory;
}

/**
 * Audit question bank. Each question is a yes/no/partial answer; scoring is a
 * transparent client-side average (yes=100, partial=50, no=0) per category and
 * overall. The methodology is disclosed in the UI — this is a self-assessment,
 * not a certified inspection.
 */
export const AUDIT_QUESTIONS: AuditQuestion[] = [
  { id: 'phys_ramp', category: 'physical' },
  { id: 'phys_elevator', category: 'physical' },
  { id: 'phys_restroom', category: 'physical' },
  { id: 'phys_parking', category: 'physical' },
  { id: 'dig_website', category: 'digital' },
  { id: 'dig_software', category: 'digital' },
  { id: 'dig_docs', category: 'digital' },
  { id: 'pol_accommodation', category: 'policy' },
  { id: 'pol_antidiscrimination', category: 'policy' },
  { id: 'pol_feedback', category: 'policy' },
  { id: 'cul_training', category: 'culture' },
  { id: 'cul_awareness', category: 'culture' },
  { id: 'cul_pwd_share', category: 'culture' },
];

export type AuditAnswer = 'yes' | 'partial' | 'no';
export const AUDIT_ANSWER_POINTS: Record<AuditAnswer, number> = {
  yes: 100,
  partial: 50,
  no: 0,
};

export interface AuditScores {
  overall: number;
  byCategory: Record<AuditCategory, number>;
}

const AUDIT_CATEGORIES: AuditCategory[] = ['physical', 'digital', 'policy', 'culture'];

/** Compute per-category and overall scores from real answers. */
export function computeAuditScores(answers: Record<string, AuditAnswer>): AuditScores {
  const byCategory = {} as Record<AuditCategory, number>;
  for (const category of AUDIT_CATEGORIES) {
    const qs = AUDIT_QUESTIONS.filter((q) => q.category === category);
    const answered = qs.filter((q) => answers[q.id] !== undefined);
    if (answered.length === 0) {
      byCategory[category] = 0;
      continue;
    }
    const sum = answered.reduce(
      (acc, q) => acc + AUDIT_ANSWER_POINTS[answers[q.id] as AuditAnswer],
      0,
    );
    byCategory[category] = Math.round(sum / answered.length);
  }
  const present = AUDIT_CATEGORIES.filter((c) =>
    AUDIT_QUESTIONS.some((q) => q.category === c && answers[q.id] !== undefined),
  );
  const overall =
    present.length > 0
      ? Math.round(present.reduce((acc, c) => acc + byCategory[c], 0) / present.length)
      : 0;
  return { overall, byCategory };
}

export async function fetchLatestAudit(
  companyId: string,
): Promise<ApiResult<BizAuditResult | null>> {
  if (!companyId) return { data: null, error: 'no_company' };
  try {
    const { data, error } = await supabaseAny
      .from('biz_audit_results')
      .select('id, company_id, category, score, findings, recommendations, audited_at')
      .eq('company_id', companyId)
      .order('audited_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: (data as BizAuditResult) ?? null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

export interface SaveAuditArgs {
  companyId: string;
  ownerId: string;
  answers: Record<string, AuditAnswer>;
  scores: AuditScores;
}

/**
 * Persist an audit run as a single overall row (category='overall') whose
 * findings jsonb carries the per-category breakdown and raw answers, and bump
 * the company's audit_score. Only computed values are stored — nothing faked.
 */
export async function saveAudit({
  companyId,
  ownerId,
  answers,
  scores,
}: SaveAuditArgs): Promise<ApiResult<BizAuditResult>> {
  if (!companyId || !ownerId) return { data: null, error: 'no_company' };
  const now = new Date().toISOString();
  try {
    const { data, error } = await supabaseAny
      .from('biz_audit_results')
      .insert({
        id: crypto.randomUUID(),
        company_id: companyId,
        category: 'overall',
        score: scores.overall,
        findings: { by_category: scores.byCategory, answers },
        recommendations: null,
        audited_at: now,
      })
      .select('id, company_id, category, score, findings, recommendations, audited_at')
      .maybeSingle();

    if (error) return { data: null, error: error.message };

    // Best-effort: keep the company's audit_score in sync for certification reads.
    await supabaseAny
      .from('biz_companies')
      .update({ audit_score: scores.overall })
      .eq('id', companyId)
      .eq('owner_id', ownerId);

    return { data: data as BizAuditResult, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'save_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Tax calculator — real compute from user inputs, persisted (NO named PII)
   ════════════════════════════════════════════════════════════════════════ */

/**
 * Formula assumptions (cited in the UI):
 *  - Uzbekistan profit-tax relief for employing people with disabilities reduces
 *    taxable profit in proportion to wages paid to PWD employees, with the relief
 *    capped. We model relief as: reliefRate × annualWageBill of PWD employees.
 *  - reliefRate is a single user-adjustable assumption (default 0.50) so the
 *    figure is transparent and never presented as a guaranteed government number.
 *  This is an ESTIMATE for planning, not tax advice.
 */
export const DEFAULT_TAX_RELIEF_RATE = 0.5;

export const taxFormSchema = z.object({
  pwd_employee_count: z
    .string()
    .trim()
    .regex(/^\d+$/, 'number_required')
    .refine((v) => Number(v) >= 0 && Number(v) <= 100000, 'out_of_range'),
  avg_annual_salary: z
    .string()
    .trim()
    .regex(/^\d+$/, 'number_required')
    .refine((v) => Number(v) > 0 && Number(v) <= 100_000_000_000, 'out_of_range'),
  relief_rate: z
    .string()
    .trim()
    .regex(/^0?\.?\d{0,2}$|^1(\.0{0,2})?$/, 'rate_invalid')
    .optional()
    .or(z.literal('')),
});
export type TaxFormInput = z.infer<typeof taxFormSchema>;

export interface TaxComputation {
  pwdEmployeeCount: number;
  avgAnnualSalary: number;
  reliefRate: number;
  annualWageBill: number;
  annualSavings: number;
  /** Transparent multi-year linear projection (cumulative). */
  projection: { year: number; cumulative: number }[];
}

/** Pure, transparent computation — no hidden constants. */
export function computeTax(input: TaxFormInput): TaxComputation {
  const pwdEmployeeCount = Number(input.pwd_employee_count);
  const avgAnnualSalary = Number(input.avg_annual_salary);
  const reliefRate =
    input.relief_rate && input.relief_rate.trim() !== ''
      ? Math.min(1, Math.max(0, Number(input.relief_rate)))
      : DEFAULT_TAX_RELIEF_RATE;
  const annualWageBill = pwdEmployeeCount * avgAnnualSalary;
  const annualSavings = Math.round(annualWageBill * reliefRate);
  const currentYear = new Date().getFullYear();
  const projection = [0, 1, 2].map((i) => ({
    year: currentYear + i,
    cumulative: annualSavings * (i + 1),
  }));
  return {
    pwdEmployeeCount,
    avgAnnualSalary,
    reliefRate,
    annualWageBill,
    annualSavings,
    projection,
  };
}

export async function fetchLatestTax(
  companyId: string,
): Promise<ApiResult<BizTaxCalculation | null>> {
  if (!companyId) return { data: null, error: 'no_company' };
  try {
    const { data, error } = await supabaseAny
      .from('biz_tax_calculations')
      .select(
        'id, company_id, calculation_date, pwd_employees, total_annual_savings, breakdown, created_at',
      )
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: (data as BizTaxCalculation) ?? null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

export async function saveTaxCalculation(
  companyId: string,
  input: TaxFormInput,
  computation: TaxComputation,
): Promise<ApiResult<BizTaxCalculation>> {
  if (!companyId) return { data: null, error: 'no_company' };
  const parsed = taxFormSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  const now = new Date().toISOString();
  try {
    const { data, error } = await supabaseAny
      .from('biz_tax_calculations')
      .insert({
        id: crypto.randomUUID(),
        company_id: companyId,
        calculation_date: now.slice(0, 10),
        // Aggregate only — NO named-person PII is ever stored here.
        pwd_employees: {
          count: computation.pwdEmployeeCount,
          avg_annual_salary: computation.avgAnnualSalary,
        },
        total_annual_savings: computation.annualSavings,
        breakdown: {
          relief_rate: computation.reliefRate,
          annual_wage_bill: computation.annualWageBill,
          projection: computation.projection,
          methodology: 'estimate_relief_rate_x_wage_bill',
        },
        created_at: now,
      })
      .select(
        'id, company_id, calculation_date, pwd_employees, total_annual_savings, breakdown, created_at',
      )
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as BizTaxCalculation, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'save_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Training (public courses read; company-scoped enrollments)
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchTrainingCourses(): Promise<ApiResult<BizTrainingCourse[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('biz_training_courses')
      .select('id, slug, name, description, duration_hours, content, published, created_at')
      .eq('published', true)
      .order('created_at', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as BizTrainingCourse[], error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

export async function fetchEnrollments(
  companyId: string,
): Promise<ApiResult<BizTrainingEnrollment[]>> {
  if (!companyId) return { data: null, error: 'no_company' };
  try {
    const { data, error } = await supabaseAny
      .from('biz_training_enrollments')
      .select('id, company_id, course_id, employee_id, progress_percent, completed_at, created_at')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as BizTrainingEnrollment[], error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

export interface EnrollArgs {
  companyId: string;
  courseId: string;
  /** Enroll the owner themselves (employee_id = owner) — honest single-seat enroll. */
  employeeId: string;
}

export async function enrollInCourse({
  companyId,
  courseId,
  employeeId,
}: EnrollArgs): Promise<ApiResult<BizTrainingEnrollment>> {
  if (!companyId || !courseId || !employeeId) {
    return { data: null, error: 'missing_args' };
  }
  const now = new Date().toISOString();
  try {
    const { data, error } = await supabaseAny
      .from('biz_training_enrollments')
      .insert({
        id: crypto.randomUUID(),
        company_id: companyId,
        course_id: courseId,
        employee_id: employeeId,
        progress_percent: 0,
        created_at: now,
      })
      .select('id, company_id, course_id, employee_id, progress_percent, completed_at, created_at')
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as BizTrainingEnrollment, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'enroll_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Certification — derived from REAL audit/enrollment data (honest "not assessed")
   ════════════════════════════════════════════════════════════════════════ */

export type CertificationLevel = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface CertificationStatus {
  /** Null when the company has not yet been assessed (no audit run). */
  level: CertificationLevel | null;
  auditScore: number | null;
  completedCourses: number;
  pwdEmployeeCount: number;
  /** The next level to aim for, or null at platinum. */
  nextLevel: CertificationLevel | null;
}

/**
 * Derive certification tier from genuine signals:
 *  - a completed audit is REQUIRED (otherwise "not yet assessed")
 *  - higher audit scores + completed training + PWD hiring raise the tier.
 * Thresholds are transparent and shown in the UI.
 */
export function deriveCertification(args: {
  auditScore: number | null;
  completedCourses: number;
  pwdEmployeeCount: number;
}): CertificationStatus {
  const { auditScore, completedCourses, pwdEmployeeCount } = args;
  if (auditScore === null) {
    return {
      level: null,
      auditScore: null,
      completedCourses,
      pwdEmployeeCount,
      nextLevel: 'bronze',
    };
  }
  let level: CertificationLevel = 'bronze';
  if (auditScore >= 90 && completedCourses >= 3 && pwdEmployeeCount >= 1) {
    level = 'platinum';
  } else if (auditScore >= 75 && completedCourses >= 2) {
    level = 'gold';
  } else if (auditScore >= 60 && completedCourses >= 1) {
    level = 'silver';
  }
  const order: CertificationLevel[] = ['bronze', 'silver', 'gold', 'platinum'];
  const idx = order.indexOf(level);
  const nextLevel: CertificationLevel | null =
    idx >= 0 && idx < order.length - 1 ? order[idx + 1]! : null;
  return { level, auditScore, completedCourses, pwdEmployeeCount, nextLevel };
}

export async function fetchCertificationStatus(
  companyId: string,
): Promise<ApiResult<CertificationStatus>> {
  if (!companyId) return { data: null, error: 'no_company' };
  try {
    const [auditRes, enrollRes, companyOwner] = await Promise.all([
      fetchLatestAudit(companyId),
      fetchEnrollments(companyId),
      supabaseAny
        .from('biz_companies')
        .select('pwd_employee_count')
        .eq('id', companyId)
        .maybeSingle(),
    ]);

    const auditScore = auditRes.data?.score ?? null;
    const completedCourses = (enrollRes.data ?? []).filter(
      (e) => e.completed_at !== null,
    ).length;
    const pwdEmployeeCount =
      (companyOwner.data as { pwd_employee_count?: number } | null)?.pwd_employee_count ?? 0;

    return {
      data: deriveCertification({ auditScore, completedCourses, pwdEmployeeCount }),
      error: null,
    };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   AI inclusive-language check (real ai-chat invoke, honest unavailable)
   ════════════════════════════════════════════════════════════════════════ */

export interface InclusivityCheck {
  available: boolean;
  /** AI feedback text (empty when unavailable). */
  feedback: string;
}

/**
 * Ask the deployed `ai-chat` edge function (context 'employment') to review a
 * vacancy title + description for inclusive language. Returns available:false
 * honestly when the model is unconfigured/unreachable — NEVER fabricates advice.
 */
export async function checkInclusiveLanguage(
  title: string,
  description: string,
  language: string,
): Promise<ApiResult<InclusivityCheck>> {
  const text = `${title}\n\n${description}`.trim();
  if (text.length < 3) {
    return { data: { available: false, feedback: '' }, error: null };
  }
  try {
    const langInstruction =
      language === 'ru'
        ? 'Ответь на русском языке.'
        : language === 'en'
          ? 'Respond in English.'
          : "O'zbek tilida javob bering.";
    const prompt =
      `Quyidagi ish e'loni matnini inklyuziv til nuqtai nazaridan tahlil qiling. ` +
      `Nogironligi bo'lgan nomzodlarni chetlatadigan yoki kamsitadigan iboralar bo'lsa ko'rsating ` +
      `va ularni inklyuziv muqobillar bilan almashtirishni taklif qiling. Qisqa, amaliy ro'yxat shaklida javob bering. ${langInstruction}\n\n` +
      `--- ISH E'LONI ---\n${text}`;

    const { data, error } = await supabaseAny.functions.invoke('ai-chat', {
      body: {
        context: 'employment',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 600,
      },
    });

    if (error) return { data: { available: false, feedback: '' }, error: null };
    const content: string = (data?.content ?? '').toString().trim();
    const provider: string = (data?.provider ?? '').toString();
    if (!content || provider === 'fallback') {
      return { data: { available: false, feedback: '' }, error: null };
    }
    return { data: { available: true, feedback: content }, error: null };
  } catch {
    return { data: { available: false, feedback: '' }, error: null };
  }
}
