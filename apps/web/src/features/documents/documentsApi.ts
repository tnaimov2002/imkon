/**
 * Documents module data layer — IMKON AI Hujjat Yordamchisi.
 *
 * Real Supabase persistence for the (P0) documents feature. Every read/write is
 * scoped to the authenticated user and validated with zod at the boundary.
 *
 * SAFETY-CRITICAL: this surface handles identity/medical PII (passport, PINFL,
 * disability group, diagnosis). There are NO hardcoded person records and NO
 * fabricated submission/signature/approval states anywhere in this module.
 *
 * Tables (all in the public schema, reachable via supabase-js):
 *   - doc_templates           (public read of published government form templates)
 *   - doc_user_profile_data   (user-scoped reusable prefill data)
 *   - doc_user_forms          (user-scoped filled/submitted applications)
 *   - doc_certificates        (user-scoped earned certificates; writes server-side)
 *   - doc_form_analytics      (user-scoped form interaction analytics)
 *
 * NOTE (see audit/raw/shared-requests-documents.md): RLS is currently DISABLED on
 * these tables. Client code scopes everything by user_id as defense-in-depth, but
 * server-side RLS must be enabled before production.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';
import type { SupportedLanguage } from '@imkon/i18n';

/* ════════════════════════════════════════════════════════════════════════
   Localization helper for {uz, uz-cyrl, ru, en} jsonb columns
   ════════════════════════════════════════════════════════════════════════ */

export type LocalizedText = Partial<Record<string, string>> | null | undefined;

/**
 * Resolve a localized jsonb value for the current language with a sane fallback
 * chain. Government templates seed `uz` reliably, so uz is the final fallback.
 */
export function localize(
  value: LocalizedText,
  language: string,
  fallback = '',
): string {
  if (!value || typeof value !== 'object') return fallback;
  const lang = language as SupportedLanguage;
  return (
    value[lang] ??
    value['uz'] ??
    value['en'] ??
    value['ru'] ??
    Object.values(value).find((v) => typeof v === 'string') ??
    fallback
  );
}

/* ════════════════════════════════════════════════════════════════════════
   Types (mirror the verified live DB schema)
   ════════════════════════════════════════════════════════════════════════ */

export type FieldType = 'text' | 'textarea' | 'select' | 'number' | 'date' | 'checkbox';

export interface TemplateField {
  id: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  pattern?: string;
}

export interface FormStructure {
  fields: TemplateField[];
}

export interface DocTemplate {
  id: string;
  slug: string;
  name: LocalizedText;
  category: string | null;
  subcategory: string | null;
  source_agency: string | null;
  purpose: LocalizedText;
  form_structure: FormStructure | null;
  required_documents: string[] | null;
  submission_methods: string[] | null;
  processing_time_days: number | null;
  success_tips: LocalizedText;
  tags: string[] | null;
  is_verified_official: boolean | null;
  published: boolean | null;
  language: string | null;
}

export type FormStatus =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'needs_revision';

export interface DocUserForm {
  id: string;
  user_id: string;
  template_id: string | null;
  filled_data: Record<string, unknown> | null;
  attachments: unknown[] | null;
  status: FormStatus;
  submission_method: string | null;
  submission_reference: string | null;
  submitted_at: string | null;
  expected_response_by: string | null;
  actual_response_at: string | null;
  outcome: string | null;
  outcome_notes: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface DocCertificate {
  id: string;
  user_id: string;
  name: string;
  issuer: string | null;
  cert_type: string | null;
  issued_at: string | null;
  verified: boolean | null;
  file_url: string | null;
  qr_code_url: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface DocUserProfileData {
  user_id: string;
  personal_info: Record<string, unknown> | null;
  family_info: Record<string, unknown> | null;
  disability_info: Record<string, unknown> | null;
  medical_summary: Record<string, unknown> | null;
  employment_history: Record<string, unknown> | null;
  education_history: Record<string, unknown> | null;
  financial_info: Record<string, unknown> | null;
  housing_info: Record<string, unknown> | null;
  preferences: Record<string, unknown> | null;
  last_updated: string | null;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

/* ════════════════════════════════════════════════════════════════════════
   Constants
   ════════════════════════════════════════════════════════════════════════ */

const DOC_BUCKET = 'cv-files';
const SIGNED_URL_TTL_SECONDS = 60 * 10; // 10 minutes
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_UPLOAD_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
] as const;

/* ════════════════════════════════════════════════════════════════════════
   Editable profile fields (what the user can fill so prefill becomes real)
   ════════════════════════════════════════════════════════════════════════ */

/** Keys stored under personal_info that the prefill mapping reads. */
export const PROFILE_PERSONAL_KEYS = [
  'full_name',
  'pinfl',
  'birth_date',
  'address',
  'phone',
  'bank_account',
] as const;
export type ProfilePersonalKey = (typeof PROFILE_PERSONAL_KEYS)[number];

/** Keys stored under disability_info. */
export const PROFILE_DISABILITY_KEYS = ['disability_group', 'vtek_certificate_no'] as const;
export type ProfileDisabilityKey = (typeof PROFILE_DISABILITY_KEYS)[number];

const personalInfoSchema = z.object({
  full_name: z.string().trim().max(200).optional(),
  pinfl: z.string().trim().regex(/^\d{0,14}$/, 'pinfl').max(14).optional(),
  birth_date: z.string().trim().max(20).optional(),
  address: z.string().trim().max(400).optional(),
  phone: z.string().trim().max(30).optional(),
  bank_account: z.string().trim().max(40).optional(),
});

const disabilityInfoSchema = z.object({
  disability_group: z.string().trim().max(10).optional(),
  vtek_certificate_no: z.string().trim().max(60).optional(),
});

export const profileFormSchema = z.object({
  personal_info: personalInfoSchema,
  disability_info: disabilityInfoSchema,
});
export type ProfileFormInput = z.infer<typeof profileFormSchema>;

/* ════════════════════════════════════════════════════════════════════════
   Templates (public read)
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchTemplates(): Promise<ApiResult<DocTemplate[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('doc_templates')
      .select(
        'id, slug, name, category, subcategory, source_agency, purpose, form_structure, required_documents, submission_methods, processing_time_days, success_tips, tags, is_verified_official, published, language',
      )
      .eq('published', true)
      .order('category', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as DocTemplate[], error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

export async function fetchTemplateById(
  templateId: string,
): Promise<ApiResult<DocTemplate>> {
  try {
    const { data, error } = await supabaseAny
      .from('doc_templates')
      .select(
        'id, slug, name, category, subcategory, source_agency, purpose, form_structure, required_documents, submission_methods, processing_time_days, success_tips, tags, is_verified_official, published, language',
      )
      .eq('id', templateId)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    if (!data) return { data: null, error: 'not_found' };
    return { data: data as DocTemplate, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Profile data (user-scoped prefill source)
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchProfileData(
  userId: string,
): Promise<ApiResult<DocUserProfileData | null>> {
  if (!userId) return { data: null, error: 'no_user' };
  try {
    const { data, error } = await supabaseAny
      .from('doc_user_profile_data')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: (data as DocUserProfileData) ?? null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

export async function saveProfileData(
  userId: string,
  input: ProfileFormInput,
): Promise<ApiResult<DocUserProfileData>> {
  if (!userId) return { data: null, error: 'no_user' };
  const parsed = profileFormSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { data, error } = await supabaseAny
      .from('doc_user_profile_data')
      .upsert(
        {
          user_id: userId,
          personal_info: parsed.data.personal_info,
          disability_info: parsed.data.disability_info,
          last_updated: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      )
      .select()
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as DocUserProfileData, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'save_failed' };
  }
}

/**
 * Map a user's stored profile data to template field ids for prefill.
 * Returns ONLY values that genuinely exist in the profile — never invents data.
 */
export function buildPrefill(
  template: DocTemplate,
  profile: DocUserProfileData | null,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!profile) return out;
  const personal = (profile.personal_info ?? {}) as Record<string, unknown>;
  const disability = (profile.disability_info ?? {}) as Record<string, unknown>;
  const family = (profile.family_info ?? {}) as Record<string, unknown>;

  const sourceByFieldId: Record<string, unknown> = {
    full_name: personal['full_name'],
    pinfl: personal['pinfl'],
    address: personal['address'],
    phone: personal['phone'],
    bank_account: personal['bank_account'],
    birth_date: personal['birth_date'],
    disability_group: disability['disability_group'],
    current_group: disability['disability_group'],
    vtek_certificate_no: disability['vtek_certificate_no'],
    parent_name: personal['full_name'],
    family_size: family['family_size'],
  };

  for (const field of template.form_structure?.fields ?? []) {
    const candidate = sourceByFieldId[field.id];
    if (candidate !== undefined && candidate !== null && String(candidate).trim() !== '') {
      out[field.id] = String(candidate);
    }
  }
  return out;
}

/* ════════════════════════════════════════════════════════════════════════
   Dynamic per-field zod validation
   ════════════════════════════════════════════════════════════════════════ */

/**
 * Build a zod schema from a template's form_structure so submitted data is
 * validated by field type and required-ness before any insert.
 */
export function buildFormSchema(fields: TemplateField[]): z.ZodObject<z.ZodRawShape> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    let base: z.ZodTypeAny;
    switch (field.type) {
      case 'number':
        base = z
          .string()
          .trim()
          .regex(/^-?\d+(\.\d+)?$/, 'number');
        break;
      case 'date':
        base = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'date');
        break;
      case 'checkbox':
        base = z.string().trim();
        break;
      case 'select':
        base = field.options && field.options.length > 0
          ? z.string().trim().refine((v) => field.options!.includes(v), 'select')
          : z.string().trim();
        break;
      case 'textarea':
      case 'text':
      default:
        base = z.string().trim().max(2000);
        if (field.pattern) {
          try {
            const re = new RegExp(field.pattern);
            base = (base as z.ZodString).regex(re, 'pattern');
          } catch {
            // ignore invalid pattern from data
          }
        }
        break;
    }

    if (field.required) {
      shape[field.id] =
        field.type === 'textarea' || field.type === 'text'
          ? (base as z.ZodString).min(1, 'required')
          : base.refine((v) => v !== undefined && v !== '', 'required');
    } else {
      shape[field.id] = base.optional().or(z.literal(''));
    }
  }
  return z.object(shape as z.ZodRawShape);
}

/* ════════════════════════════════════════════════════════════════════════
   User forms (list + submit)
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchUserForms(
  userId: string,
): Promise<ApiResult<DocUserForm[]>> {
  if (!userId) return { data: null, error: 'no_user' };
  try {
    const { data, error } = await supabaseAny
      .from('doc_user_forms')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as DocUserForm[], error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

/** Cryptographically-random submission reference, e.g. IMK-7F3A2B9C. */
export function generateReference(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `IMK-${hex}`;
}

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD for the date column
}

export interface SubmitFormArgs {
  userId: string;
  template: DocTemplate;
  filledData: Record<string, string>;
  submissionMethod: string;
  attachments?: unknown[];
}

export async function submitForm({
  userId,
  template,
  filledData,
  submissionMethod,
  attachments = [],
}: SubmitFormArgs): Promise<ApiResult<DocUserForm>> {
  if (!userId) return { data: null, error: 'no_user' };

  // Validate against the template's own field schema before persisting.
  const fields = template.form_structure?.fields ?? [];
  const schema = buildFormSchema(fields);
  const parsed = schema.safeParse(filledData);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { data: null, error: `${first?.path?.join('.') ?? 'field'}:${first?.message ?? 'invalid'}` };
  }

  const now = new Date().toISOString();
  const reference = generateReference();
  const processingDays = template.processing_time_days ?? 30;

  try {
    const { data, error } = await supabaseAny
      .from('doc_user_forms')
      .insert({
        user_id: userId,
        template_id: template.id,
        filled_data: parsed.data,
        attachments,
        status: 'submitted',
        submission_method: submissionMethod,
        submission_reference: reference,
        submitted_at: now,
        expected_response_by: addDays(processingDays),
      })
      .select()
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as DocUserForm, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'submit_failed' };
  }
}

/** Persist an in-progress draft (no reference, status='draft'). */
export async function saveDraft({
  userId,
  template,
  filledData,
}: {
  userId: string;
  template: DocTemplate;
  filledData: Record<string, string>;
}): Promise<ApiResult<DocUserForm>> {
  if (!userId) return { data: null, error: 'no_user' };
  try {
    const { data, error } = await supabaseAny
      .from('doc_user_forms')
      .insert({
        user_id: userId,
        template_id: template.id,
        filled_data: filledData,
        status: 'draft',
      })
      .select()
      .maybeSingle();

    if (error) return { data: null, error: error.message };
    return { data: data as DocUserForm, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'save_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Analytics (best-effort, non-blocking)
   ════════════════════════════════════════════════════════════════════════ */

export interface FormAnalyticsArgs {
  userId: string;
  templateId?: string | null;
  timeToCompleteSeconds?: number;
  aiPrefillAccuracy?: number;
  fieldsEditedCount?: number;
  abandoned?: boolean;
}

export async function recordFormAnalytics(args: FormAnalyticsArgs): Promise<void> {
  if (!args.userId) return;
  try {
    await supabaseAny.from('doc_form_analytics').insert({
      user_id: args.userId,
      template_id: args.templateId ?? null,
      time_to_complete_seconds: args.timeToCompleteSeconds ?? null,
      ai_prefill_accuracy: args.aiPrefillAccuracy ?? null,
      fields_edited_count: args.fieldsEditedCount ?? null,
      abandoned: args.abandoned ?? false,
    });
  } catch {
    // analytics is non-critical; never block the user flow
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Certificates (user-scoped; signed download for private files)
   ════════════════════════════════════════════════════════════════════════ */

export async function fetchCertificates(
  userId: string,
): Promise<ApiResult<DocCertificate[]>> {
  if (!userId) return { data: null, error: 'no_user' };
  try {
    const { data, error } = await supabaseAny
      .from('doc_certificates')
      .select('*')
      .eq('user_id', userId)
      .order('issued_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as DocCertificate[], error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'fetch_failed' };
  }
}

/**
 * Resolve a downloadable URL for a certificate file_url. If the stored value is
 * already an absolute http(s) URL, return it; otherwise treat it as a storage
 * object path inside the private `certificates` bucket and mint a signed URL.
 */
export async function getCertificateDownloadUrl(
  fileUrl: string,
): Promise<ApiResult<string>> {
  if (!fileUrl) return { data: null, error: 'no_file' };
  if (/^https?:\/\//i.test(fileUrl)) return { data: fileUrl, error: null };
  try {
    const path = fileUrl.replace(/^certificates\//, '');
    const { data, error } = await supabaseAny.storage
      .from('certificates')
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
    if (error) return { data: null, error: error.message };
    return { data: data?.signedUrl ?? null, error: data?.signedUrl ? null : 'no_url' };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'sign_failed' };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Upload + analyze (FormUploadAnalyze)
   ════════════════════════════════════════════════════════════════════════ */

export interface UploadedDoc {
  path: string;
  name: string;
  size: number;
  signedUrl: string | null;
}

export function validateUploadFile(file: File): string | null {
  if (file.size > MAX_UPLOAD_BYTES) return 'too_large';
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type as (typeof ALLOWED_UPLOAD_TYPES)[number])) {
    return 'bad_type';
  }
  return null;
}

/** Upload a document to the private cv-files bucket under the user's folder. */
export async function uploadDocument(
  userId: string,
  file: File,
): Promise<ApiResult<UploadedDoc>> {
  if (!userId) return { data: null, error: 'no_user' };
  const invalid = validateUploadFile(file);
  if (invalid) return { data: null, error: invalid };

  const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(-120);
  const path = `${userId}/documents/${Date.now()}_${safeName}`;

  try {
    const { error: uploadError } = await supabaseAny.storage
      .from(DOC_BUCKET)
      .upload(path, file, { upsert: false, contentType: file.type });

    if (uploadError) return { data: null, error: uploadError.message };

    let signedUrl: string | null = null;
    const { data: signed } = await supabaseAny.storage
      .from(DOC_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
    signedUrl = signed?.signedUrl ?? null;

    return { data: { path, name: file.name, size: file.size, signedUrl }, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'upload_failed' };
  }
}

export interface AnalyzeResult {
  available: boolean;
  content: string;
}

/**
 * Ask the real AI service (ai-chat edge function) to analyze an uploaded form
 * by name + type. Returns available:false honestly when the model is
 * unconfigured/unreachable — NEVER fabricates an analysis.
 */
export async function analyzeDocument(
  fileName: string,
  language: string,
): Promise<ApiResult<AnalyzeResult>> {
  try {
    const langInstruction =
      language === 'ru'
        ? 'Ответь на русском языке.'
        : language === 'en'
          ? 'Respond in English.'
          : "O'zbek tilida javob bering.";
    const prompt =
      `Foydalanuvchi "${fileName}" nomli ariza/hujjat faylini yukladi. ` +
      `Fayl nomidan kelib chiqib, bu qanday turdagi hujjat bo'lishi mumkinligini, ` +
      `qaysi davlat organiga tegishli ekanligini va to'ldirishda nimalarga e'tibor ` +
      `berish kerakligini qisqa va aniq tushuntiring. Tibbiy tashxis qo'ymang. ${langInstruction}`;

    const { data, error } = await supabaseAny.functions.invoke('ai-chat', {
      body: {
        context: 'general',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 600,
      },
    });

    if (error) return { data: { available: false, content: '' }, error: null };
    const content: string = (data?.content ?? '').toString().trim();
    const provider: string = (data?.provider ?? '').toString();
    if (!content || provider === 'fallback') {
      return { data: { available: false, content: '' }, error: null };
    }
    return { data: { available: true, content }, error: null };
  } catch {
    return { data: { available: false, content: '' }, error: null };
  }
}

/* ════════════════════════════════════════════════════════════════════════
   Signature summary (DigitalSignatures) — derived from REAL submitted forms
   ════════════════════════════════════════════════════════════════════════ */

/**
 * A form counts as "signed" only when its attachments carry an explicit
 * signature marker. We never infer a signature from submission alone.
 */
export function isFormSigned(form: DocUserForm): boolean {
  const att = form.attachments;
  if (!Array.isArray(att)) return false;
  return att.some((a) => {
    if (!a || typeof a !== 'object') return false;
    const rec = a as Record<string, unknown>;
    return rec['kind'] === 'signature' || rec['type'] === 'signature' || rec['signed'] === true;
  });
}

export async function fetchSignedForms(
  userId: string,
): Promise<ApiResult<DocUserForm[]>> {
  const res = await fetchUserForms(userId);
  if (res.error || !res.data) return res;
  return { data: res.data.filter(isFormSigned), error: null };
}
