/**
 * embedWidgetsApi.ts — Data layer for the IMKON Embed Widgets feature.
 *
 * Owns CRUD over `public.embed_configs`:
 *   columns: id, user_id, widget_type, config jsonb, public_key, is_active,
 *            created_at.
 *   RLS: a single ALL policy `user_id = auth.uid()` (USING + WITH CHECK), so a
 *   user can only read/write/delete their own widget configs. `public_key` is
 *   generated server-side (encode(gen_random_bytes(16),'hex')) and `is_active`
 *   defaults true — we never fabricate these client-side.
 *
 * Live preview data comes from REAL public content:
 *   - vacancies  → list_vacancies RPC (or emp_vacancies fallback)
 *   - events     → public.events
 *   - courses    → list_courses RPC (or courses fallback)
 *   - campaigns  → list_campaigns RPC (or soc_campaigns fallback)
 *   - accessibility-checker → no list data (interactive tool); preview is static.
 *
 * HONESTY: There is NO deployed public serving endpoint for the widgets yet, so
 * the generated embed snippet is labelled preview-only by the UI and a
 * shared-request asks for an edge-fn serving endpoint. Analytics are reported as
 * "no data until widgets are served" — never invented impression/click numbers.
 * The partner CTA uses the deployed `partnership-inquiry-submit` edge function.
 */
import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Widget type catalog ── */

export const WIDGET_TYPES = [
  'vacancies',
  'events',
  'courses',
  'campaigns',
  'accessibility-checker',
] as const;

export type WidgetType = (typeof WIDGET_TYPES)[number];

export function isWidgetType(value: string): value is WidgetType {
  return (WIDGET_TYPES as readonly string[]).includes(value);
}

/* ── Config shape (stored in jsonb) ── */

export const widgetConfigSchema = z.object({
  title: z.string().trim().max(120).optional(),
  theme: z.enum(['light', 'dark', 'auto']).default('light'),
  size: z.enum(['small', 'medium', 'large', 'responsive']).default('medium'),
  limit: z.number().int().min(1).max(10).default(5),
  lang: z.enum(['uz', 'uz-cyrl', 'ru', 'en']).default('uz'),
});

export type WidgetConfig = z.infer<typeof widgetConfigSchema>;

export const DEFAULT_CONFIG: WidgetConfig = {
  theme: 'light',
  size: 'medium',
  limit: 5,
  lang: 'uz',
};

/* ── Row type ── */

export interface EmbedConfig {
  id: string;
  user_id: string;
  widget_type: WidgetType;
  config: WidgetConfig;
  public_key: string;
  is_active: boolean;
  created_at: string;
}

/* ── Error normalization ── */

function msg(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string' && m) return m;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

function normalizeConfig(raw: unknown): WidgetConfig {
  const parsed = widgetConfigSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : { ...DEFAULT_CONFIG };
}

function toEmbedConfig(row: Record<string, unknown>): EmbedConfig {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    widget_type: (isWidgetType(String(row.widget_type)) ? String(row.widget_type) : 'vacancies') as WidgetType,
    config: normalizeConfig(row.config),
    public_key: String(row.public_key ?? ''),
    is_active: Boolean(row.is_active),
    created_at: String(row.created_at ?? ''),
  };
}

const SELECT_COLS = 'id, user_id, widget_type, config, public_key, is_active, created_at';

/* ── CRUD ── */

export async function listMyConfigs(userId: string): Promise<EmbedConfig[]> {
  const { data, error } = await supabaseAny
    .from('embed_configs')
    .select(SELECT_COLS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(msg(error, 'Failed to load widget configs'));
  return (data ?? []).map((r: Record<string, unknown>) => toEmbedConfig(r));
}

export interface CreateConfigInput {
  userId: string;
  widgetType: WidgetType;
  config: WidgetConfig;
}

/**
 * Create a widget config. We deliberately do NOT set public_key — the DB default
 * generates a real random hex key server-side. is_active defaults true.
 */
export async function createConfig(input: CreateConfigInput): Promise<EmbedConfig> {
  const { data, error } = await supabaseAny
    .from('embed_configs')
    .insert({
      user_id: input.userId,
      widget_type: input.widgetType,
      config: input.config,
    })
    .select(SELECT_COLS)
    .single();
  if (error) throw new Error(msg(error, 'Failed to create widget'));
  return toEmbedConfig(data as Record<string, unknown>);
}

export async function updateConfig(
  id: string,
  patch: { config?: WidgetConfig; isActive?: boolean },
): Promise<EmbedConfig> {
  const updates: Record<string, unknown> = {};
  if (patch.config !== undefined) updates.config = patch.config;
  if (patch.isActive !== undefined) updates.is_active = patch.isActive;
  const { data, error } = await supabaseAny
    .from('embed_configs')
    .update(updates)
    .eq('id', id)
    .select(SELECT_COLS)
    .single();
  if (error) throw new Error(msg(error, 'Failed to update widget'));
  return toEmbedConfig(data as Record<string, unknown>);
}

export async function deleteConfig(id: string): Promise<void> {
  const { error } = await supabaseAny.from('embed_configs').delete().eq('id', id);
  if (error) throw new Error(msg(error, 'Failed to delete widget'));
}

/* ── Localized jsonb helper ── */

type LocalizedText = Record<string, string> | string | null | undefined;

function localize(value: LocalizedText, lang: string): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  const base = lang.startsWith('uz') ? 'uz' : lang.slice(0, 2);
  return (
    value[lang] ?? value[base] ?? value['uz'] ?? value['en'] ?? value['ru'] ??
    Object.values(value)[0] ?? ''
  );
}

/* ── Live preview data (REAL public content) ── */

export interface PreviewItem {
  id: string;
  primary: string;
  secondary: string;
}

async function previewVacancies(limit: number): Promise<PreviewItem[]> {
  try {
    const { data, error } = await supabaseAny.rpc('list_vacancies', {
      p_work_arrangement: null,
      p_search: null,
      p_limit: limit,
      p_offset: 0,
    });
    if (error) throw error;
    return (data ?? []).slice(0, limit).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      primary: String(r.title ?? ''),
      secondary: [r.industry, r.work_arrangement].filter(Boolean).join(' · '),
    }));
  } catch {
    const { data } = await supabaseAny
      .from('emp_vacancies')
      .select('id, title, industry, work_arrangement')
      .eq('status', 'active')
      .limit(limit);
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      primary: String(r.title ?? ''),
      secondary: [r.industry, r.work_arrangement].filter(Boolean).join(' · '),
    }));
  }
}

async function previewEvents(limit: number): Promise<PreviewItem[]> {
  const { data, error } = await supabaseAny
    .from('events')
    .select('id, title, city, start_time')
    .order('start_time', { ascending: true })
    .limit(limit);
  if (error) throw new Error(msg(error, 'Failed to load events'));
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: String(r.id),
    primary: String(r.title ?? ''),
    secondary: String(r.city ?? ''),
  }));
}

async function previewCourses(limit: number): Promise<PreviewItem[]> {
  try {
    const { data, error } = await supabaseAny.rpc('list_courses', {
      p_category: null,
      p_level: null,
      p_search: null,
      p_limit: limit,
      p_offset: 0,
    });
    if (error) throw error;
    return (data ?? []).slice(0, limit).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      primary: String(r.title ?? r.title_uz ?? ''),
      secondary: String(r.category ?? ''),
    }));
  } catch {
    const { data } = await supabaseAny
      .from('courses')
      .select('id, title, category')
      .eq('status', 'published')
      .limit(limit);
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      primary: String(r.title ?? ''),
      secondary: String(r.category ?? ''),
    }));
  }
}

async function previewCampaigns(limit: number, lang: string): Promise<PreviewItem[]> {
  try {
    const { data, error } = await supabaseAny.rpc('list_campaigns', {
      p_category: null,
      p_limit: limit,
    });
    if (error) throw error;
    return (data ?? []).slice(0, limit).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      primary: localize(r.title as LocalizedText, lang) || String(r.title ?? ''),
      secondary: String(r.category ?? ''),
    }));
  } catch {
    const { data } = await supabaseAny
      .from('soc_campaigns')
      .select('id, title, category')
      .eq('status', 'active')
      .limit(limit);
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      primary: String(r.title ?? ''),
      secondary: String(r.category ?? ''),
    }));
  }
}

/**
 * Fetch real preview rows for a widget type. Returns [] for the accessibility
 * checker (interactive tool, not a data list — UI renders a static preview).
 * Throws on hard failure so the UI shows an honest error state.
 */
export async function fetchPreviewItems(
  widgetType: WidgetType,
  config: WidgetConfig,
): Promise<PreviewItem[]> {
  const limit = config.limit ?? 5;
  switch (widgetType) {
    case 'vacancies':
      return previewVacancies(limit);
    case 'events':
      return previewEvents(limit);
    case 'courses':
      return previewCourses(limit);
    case 'campaigns':
      return previewCampaigns(limit, config.lang ?? 'uz');
    case 'accessibility-checker':
      return [];
    default:
      return [];
  }
}

/* ── Embed snippet generator (real public_key) ── */

const SERVE_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/embed-serve`;

/**
 * Build the iframe + script snippets that reference the REAL public_key. The
 * serving endpoint (`embed-serve`) is NOT deployed yet — the caller MUST present
 * this snippet as preview-only and not imply it is live.
 */
export function buildSnippets(publicKey: string): { iframe: string; script: string; serveUrl: string } {
  const serveUrl = `${SERVE_BASE}?key=${encodeURIComponent(publicKey)}`;
  const iframe = `<iframe
  src="${serveUrl}"
  title="IMKON Widget"
  width="100%"
  height="420"
  style="border:0;border-radius:12px"
  loading="lazy">
</iframe>`;
  const script = `<div id="imkon-widget-${publicKey}"></div>
<script
  src="${SERVE_BASE}/loader.js"
  data-imkon-key="${publicKey}"
  async>
</script>`;
  return { iframe, script, serveUrl };
}

/* ── Partner CTA (deployed partnership-inquiry-submit) ── */

const FUNCTIONS_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const partnerInquirySchema = z.object({
  organization_name: z.string().trim().min(2).max(200),
  contact_name: z.string().trim().min(2).max(160),
  contact_email: z.string().trim().email().max(254),
  contact_phone: z.string().trim().max(40).optional().or(z.literal('')),
  message: z.string().trim().max(4000).optional().or(z.literal('')),
});

export type PartnerInquiryInput = z.infer<typeof partnerInquirySchema>;

/**
 * Submit a real partnership inquiry via the deployed (verify_jwt = false) edge
 * function. Returns null on success or an error message. Never fakes success.
 */
export async function submitPartnerInquiry(input: PartnerInquiryInput): Promise<string | null> {
  try {
    const res = await fetch(`${FUNCTIONS_BASE}/partnership-inquiry-submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({
        organization_name: input.organization_name,
        partnership_type: 'embed-widgets',
        contact_name: input.contact_name,
        contact_email: input.contact_email,
        contact_phone: input.contact_phone || null,
        message: input.message || null,
      }),
    });
    const json = (await res.json().catch(() => null)) as
      | { success?: boolean; error?: string }
      | null;
    if (!res.ok || !json || json.success !== true) {
      return json?.error ?? `HTTP ${res.status}`;
    }
    return null;
  } catch (error) {
    return msg(error, 'Submission failed');
  }
}
