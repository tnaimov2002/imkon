/**
 * Public pages data layer.
 *
 * Reads (anon, RLS-public views):
 *  - content_help_articles  — published help articles (localized jsonb)
 *  - content_faq_items      — published FAQ entries (localized jsonb)
 *  - content_press_releases — published press releases (localized jsonb)
 *  These views are EMPTY until seeded (see audit/raw/db-requests-pages.sql).
 *  Honest empty states are surfaced by the UI; nothing is fabricated.
 *
 * Writes (deployed edge functions, verify_jwt = false → accept anon):
 *  - contact-submit             → support.contact_submissions
 *  - partnership-inquiry-submit → support.partnership_inquiries
 *  - page-feedback-submit       → content.page_feedback
 *  - job-application-submit      (multipart) → support.job_applications
 *
 * Honesty constraints:
 *  - No fabricated articles/FAQs/press. Empty/error states are explicit.
 *  - Submit helpers return the real edge-function result; the UI never shows a
 *    success state unless the function returned ok. Errors surface to the user.
 */

import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

/* ── Localized jsonb helper ({uz,ru,en}, uz fallback) ── */

export type LocalizedField = Record<string, string> | string | null | undefined;

export function localized(value: LocalizedField, lang: string): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  const key = lang.startsWith('uz') ? 'uz' : lang.slice(0, 2);
  return value[key] ?? value.uz ?? value.ru ?? value.en ?? '';
}

/* ── Content row types (as exposed by the public bridge views) ── */

export interface HelpArticleRow {
  id: string;
  slug: string;
  category: string;
  title: LocalizedField;
  body_md: LocalizedField;
  reading_time_minutes: number | null;
  tags: string[] | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface FaqItemRow {
  id: string;
  category: string;
  question: LocalizedField;
  answer_md: LocalizedField;
  sort_order: number | null;
  published: boolean;
  created_at: string;
}

export interface PressReleaseRow {
  id: string;
  slug: string;
  title: LocalizedField;
  subtitle: LocalizedField;
  body_md: LocalizedField;
  published_at: string | null;
  featured_image_url: string | null;
  published: boolean;
  created_at: string;
}

/* ── Reads ── */

export async function fetchHelpArticles(): Promise<Result<HelpArticleRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('content_help_articles')
      .select('*')
      .order('category', { ascending: true });
    if (error) return { data: [], error: errMessage(error) };
    return { data: (data ?? []) as HelpArticleRow[], error: null };
  } catch (error) {
    return { data: [], error: errMessage(error) };
  }
}

export async function fetchFaqItems(): Promise<Result<FaqItemRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('content_faq_items')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) return { data: [], error: errMessage(error) };
    return { data: (data ?? []) as FaqItemRow[], error: null };
  } catch (error) {
    return { data: [], error: errMessage(error) };
  }
}

export async function fetchPressReleases(): Promise<Result<PressReleaseRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('content_press_releases')
      .select('*')
      .order('published_at', { ascending: false });
    if (error) return { data: [], error: errMessage(error) };
    return { data: (data ?? []) as PressReleaseRow[], error: null };
  } catch (error) {
    return { data: [], error: errMessage(error) };
  }
}

/* ── Edge function invocation helper (anon) ──
 * We POST directly with the anon key so unauthenticated visitors can submit.
 * The functions have verify_jwt = false, so the anon key in the Authorization
 * header is accepted. We surface the real HTTP/JSON error to the caller. */

const FUNCTIONS_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

async function invokeJson<T>(slug: string, body: unknown): Promise<Result<T | null>> {
  try {
    const res = await fetch(`${FUNCTIONS_BASE}/${slug}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => null)) as
      | { success?: boolean; error?: string }
      | null;
    if (!res.ok || !json || json.success !== true) {
      return { data: null, error: json?.error ?? `HTTP ${res.status}` };
    }
    return { data: json as T, error: null };
  } catch (error) {
    return { data: null, error: errMessage(error) };
  }
}

async function invokeForm<T>(slug: string, form: FormData): Promise<Result<T | null>> {
  try {
    const res = await fetch(`${FUNCTIONS_BASE}/${slug}`, {
      method: 'POST',
      headers: {
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: form,
    });
    const json = (await res.json().catch(() => null)) as
      | { success?: boolean; error?: string }
      | null;
    if (!res.ok || !json || json.success !== true) {
      return { data: null, error: json?.error ?? `HTTP ${res.status}` };
    }
    return { data: json as T, error: null };
  } catch (error) {
    return { data: null, error: errMessage(error) };
  }
}

/* ── Contact submission ── */

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  topic: z.string().trim().min(1).max(60),
  message: z.string().trim().min(5).max(4000),
  language: z.enum(['uz', 'uz-cyrl', 'ru', 'en']),
  needs_sign_language: z.boolean(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export async function submitContact(input: ContactInput): Promise<Result<boolean>> {
  const res = await invokeJson('contact-submit', {
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    topic: input.topic,
    message: input.message,
    language: input.language,
    needs_sign_language: input.needs_sign_language,
  });
  return { data: res.error === null, error: res.error };
}

/* ── Partnership inquiry ── */

export const partnershipSchema = z.object({
  organization_name: z.string().trim().min(2).max(200),
  partnership_type: z.string().trim().min(1).max(60),
  contact_name: z.string().trim().min(2).max(160),
  contact_email: z.string().trim().email().max(254),
  contact_phone: z.string().trim().max(40).optional().or(z.literal('')),
  message: z.string().trim().max(4000).optional().or(z.literal('')),
});

export type PartnershipInput = z.infer<typeof partnershipSchema>;

export async function submitPartnership(input: PartnershipInput): Promise<Result<boolean>> {
  const res = await invokeJson('partnership-inquiry-submit', {
    organization_name: input.organization_name,
    partnership_type: input.partnership_type,
    contact_name: input.contact_name,
    contact_email: input.contact_email,
    contact_phone: input.contact_phone || null,
    message: input.message || null,
  });
  return { data: res.error === null, error: res.error };
}

/* ── Page feedback ── */

export async function submitPageFeedback(
  pagePath: string,
  isHelpful: boolean,
): Promise<Result<boolean>> {
  const res = await invokeJson('page-feedback-submit', {
    page_path: pagePath,
    is_helpful: isHelpful,
  });
  return { data: res.error === null, error: res.error };
}

/* ── Spontaneous job application ──
 * job_postings is empty (no open roles). The deployed job-application-submit
 * function requires a job_posting_id and writes via multipart. For spontaneous
 * applications there is no posting to reference, so we route through the proven
 * contact-submit function with topic = "careers" (correct column mapping,
 * verify_jwt = false). See audit/raw/shared-requests-pages.md for the request to
 * support an explicit spontaneous-application path on job-application-submit. */

export const spontaneousApplicationSchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  message: z.string().trim().min(5).max(4000),
});

export type SpontaneousApplicationInput = z.infer<typeof spontaneousApplicationSchema>;

export async function submitSpontaneousApplication(
  input: SpontaneousApplicationInput,
): Promise<Result<boolean>> {
  const res = await invokeJson('contact-submit', {
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    topic: 'careers',
    message: input.message,
    language: 'uz',
    needs_sign_language: false,
  });
  return { data: res.error === null, error: res.error };
}

/* Re-exported so callers can build a real multipart application once postings
 * exist. Unused by spontaneous flow above but available for the role-specific
 * path the route owner can wire when job_postings is seeded. */
export async function submitJobApplication(form: FormData): Promise<Result<boolean>> {
  const res = await invokeForm('job-application-submit', form);
  return { data: res.error === null, error: res.error };
}
