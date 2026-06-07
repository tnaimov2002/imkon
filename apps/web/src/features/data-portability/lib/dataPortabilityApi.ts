/**
 * dataPortabilityApi — the real data layer for the GDPR / Uzbek-data-law
 * "Data Rights" surface (route /dashboard/data-portability).
 *
 * Every function here performs a REAL Supabase operation against user-scoped
 * (RLS auth.uid()=user_id) tables, the data-export edge function, private
 * storage signed URLs, or the accessibility-prefs RPCs. NOTHING here fabricates
 * success: when a backend dependency is missing or unconfigured, an honest
 * error / unavailable signal is returned so the UI can surface it truthfully.
 *
 * Tables (public, user-scoped):
 *   - export_requests   (Article 20 portability request lifecycle)
 *   - deletion_requests (Article 17 erasure request with cooling-off window)
 * RPCs:
 *   - get_my_accessibility_prefs / save_my_accessibility_prefs
 *     (Article 18/21 processing restrictions persisted under prefs.privacy_restrictions)
 * Edge function:
 *   - data-export (service-role assembler -> uploads JSON/CSV -> marks row ready)
 * Storage:
 *   - cv-files bucket, ${user.id}/exports/ prefix (fallback until a dedicated
 *     'exports' bucket exists — see shared-requests)
 */

import { z } from 'zod';
import { supabaseAny as supabase } from '@/lib/supabase';

/* ═══ Error helpers ═══ */

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const m = (error as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'Unexpected error';
}

/**
 * Detects the "table/function/bucket not provisioned" class of errors so the UI
 * can render an honest "feature pending provisioning" state instead of a scary
 * raw error. Never used to fabricate success.
 */
export function isBackendMissing(error: unknown): boolean {
  const msg = getErrorMessage(error).toLowerCase();
  return (
    msg.includes('does not exist') ||
    msg.includes('not found') ||
    msg.includes('could not find') ||
    msg.includes('schema cache') ||
    msg.includes('relation') ||
    msg.includes('404')
  );
}

/* ═══ Constants ═══ */

export const EXPORT_BUCKET = 'cv-files';
export const EXPORT_PREFIX = 'exports';

/** Canonical data categories. Each maps to one or more real user-scoped tables. */
export const DATA_CATEGORY_KEYS = [
  'identity',
  'forms',
  'certificates',
  'mood',
  'assessments',
  'vitals',
  'emergency',
  'notifications',
  'exports',
] as const;
export type DataCategoryKey = (typeof DATA_CATEGORY_KEYS)[number];

/** Export scope tokens accepted by export_requests.scope[]. */
export const EXPORT_SCOPE_KEYS = ['all', ...DATA_CATEGORY_KEYS] as const;

export const EXPORT_FORMATS = ['json', 'csv', 'pdf'] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

/** Sensitive processing-restriction toggles. ALL default OFF (opt-in consent). */
export const RESTRICTION_KEYS = [
  'ai_training',
  'research',
  'marketing',
  'personalization',
  'data_sharing',
] as const;
export type RestrictionKey = (typeof RESTRICTION_KEYS)[number];

export type PrivacyRestrictions = Record<RestrictionKey, boolean>;

export const DEFAULT_RESTRICTIONS: PrivacyRestrictions = {
  ai_training: false,
  research: false,
  marketing: false,
  personalization: false,
  data_sharing: false,
};

/* ═══ Inventory counts ═══ */

export interface CategoryCount {
  key: DataCategoryKey;
  /** null = count unavailable (table missing / error), distinct from 0. */
  count: number | null;
  unavailable: boolean;
}

/**
 * One user-scoped table per category. The 'identity' category counts the user's
 * own profile row. user_profiles is keyed by `id` (= auth uid); everything else
 * is keyed by `user_id`. emergency = contacts + plans summed.
 */
const CATEGORY_TABLES: Record<DataCategoryKey, { table: string; userColumn: string }[]> = {
  identity: [{ table: 'user_profiles', userColumn: 'id' }],
  forms: [{ table: 'doc_user_forms', userColumn: 'user_id' }],
  certificates: [{ table: 'doc_certificates', userColumn: 'user_id' }],
  mood: [{ table: 'mh_mood_entries', userColumn: 'user_id' }],
  assessments: [{ table: 'mh_assessments', userColumn: 'user_id' }],
  vitals: [{ table: 'ph_vital_records', userColumn: 'user_id' }],
  emergency: [
    { table: 'emergency_contacts', userColumn: 'user_id' },
    { table: 'emergency_plans', userColumn: 'user_id' },
  ],
  notifications: [{ table: 'notifications', userColumn: 'user_id' }],
  exports: [{ table: 'export_requests', userColumn: 'user_id' }],
};

async function countTable(table: string, userColumn: string, userId: string): Promise<number | null> {
  try {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true })
      .eq(userColumn, userId);
    if (error) return null;
    return count ?? 0;
  } catch {
    return null;
  }
}

/** Real per-category aggregate counts for the authenticated user. */
export async function fetchInventoryCounts(userId: string): Promise<CategoryCount[]> {
  const entries = await Promise.all(
    DATA_CATEGORY_KEYS.map(async (key) => {
      const sources = CATEGORY_TABLES[key];
      const counts = await Promise.all(
        sources.map((s) => countTable(s.table, s.userColumn, userId)),
      );
      // If every source for this category failed, mark unavailable. Otherwise sum
      // the ones that succeeded.
      const succeeded = counts.filter((c): c is number => c !== null);
      if (succeeded.length === 0) {
        return { key, count: null, unavailable: true } satisfies CategoryCount;
      }
      const total = succeeded.reduce((sum, c) => sum + c, 0);
      return { key, count: total, unavailable: false } satisfies CategoryCount;
    }),
  );
  return entries;
}

/* ═══ Export requests ═══ */

export interface ExportRequestRow {
  id: string;
  user_id: string;
  scope: string[];
  format: ExportFormat;
  status: 'pending' | 'processing' | 'ready' | 'failed' | 'expired';
  file_url: string | null;
  requested_at: string;
  completed_at: string | null;
  expires_at: string | null;
  error_detail: string | null;
}

export const exportRequestSchema = z.object({
  scope: z.array(z.enum(EXPORT_SCOPE_KEYS)).min(1, 'Select at least one category'),
  format: z.enum(EXPORT_FORMATS),
});
export type ExportRequestInput = z.infer<typeof exportRequestSchema>;

export async function fetchExportRequests(userId: string): Promise<{
  data: ExportRequestRow[];
  error?: string;
  backendMissing?: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('export_requests')
      .select('*')
      .eq('user_id', userId)
      .order('requested_at', { ascending: false })
      .limit(50);
    if (error) {
      return { data: [], error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as ExportRequestRow[] };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }
}

/**
 * Create a real export_requests row (pending) then invoke the data-export edge
 * function which assembles the data server-side and flips the row to ready.
 * Returns the created row id so the caller can poll. On invoke failure we leave
 * the row for the operator/cron and surface an honest message (the row still
 * exists as the legal record of the request).
 */
export async function createExportRequest(
  userId: string,
  input: ExportRequestInput,
): Promise<{ id: string | null; invoked: boolean; error?: string; backendMissing?: boolean }> {
  const parsed = exportRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { id: null, invoked: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  }

  let insertedId: string;
  try {
    const { data, error } = await supabase
      .from('export_requests')
      .insert({ user_id: userId, scope: parsed.data.scope, format: parsed.data.format, status: 'pending' })
      .select('id')
      .single();
    if (error || !data?.id) {
      return {
        id: null,
        invoked: false,
        error: error ? getErrorMessage(error) : 'No row id returned',
        backendMissing: isBackendMissing(error),
      };
    }
    insertedId = data.id as string;
  } catch (err) {
    return { id: null, invoked: false, error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }

  // Invoke the assembler. functions.invoke attaches the user's JWT automatically.
  try {
    const { error } = await supabase.functions.invoke('data-export', {
      body: { request_id: insertedId },
    });
    if (error) {
      // Row persisted but assembler unavailable — honest "processing pending" state.
      return { id: insertedId, invoked: false, error: getErrorMessage(error) };
    }
    return { id: insertedId, invoked: true };
  } catch (err) {
    return { id: insertedId, invoked: false, error: getErrorMessage(err) };
  }
}

/** Fetch a single export request row (for polling). */
export async function fetchExportRequestById(id: string): Promise<ExportRequestRow | null> {
  try {
    const { data, error } = await supabase
      .from('export_requests')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error || !data) return null;
    return data as ExportRequestRow;
  } catch {
    return null;
  }
}

/**
 * Create a short-lived SIGNED URL for a ready export artifact. The bucket is
 * private; we never use getPublicUrl. file_url stores the storage object path.
 */
export async function getExportSignedUrl(
  filePath: string,
  expiresInSeconds = 300,
): Promise<{ url: string; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from(EXPORT_BUCKET)
      .createSignedUrl(filePath, expiresInSeconds);
    if (error || !data?.signedUrl) {
      return { url: '', error: error ? getErrorMessage(error) : 'No signed URL returned' };
    }
    return { url: data.signedUrl };
  } catch (err) {
    return { url: '', error: getErrorMessage(err) };
  }
}

/* ═══ Deletion requests (Article 17 — erasure) ═══ */

export interface DeletionRequestRow {
  id: string;
  user_id: string;
  reason: string | null;
  scope: 'account' | 'data_category';
  data_categories: string[];
  status: 'pending' | 'confirmed' | 'processing' | 'completed' | 'cancelled';
  requested_at: string;
  confirm_by: string;
  processed_at: string | null;
}

export const deletionRequestSchema = z.object({
  scope: z.enum(['account', 'data_category']),
  data_categories: z.array(z.string()).default([]),
  reason: z.string().max(1000).optional(),
});
export type DeletionRequestInput = z.infer<typeof deletionRequestSchema>;

export async function fetchDeletionRequests(userId: string): Promise<{
  data: DeletionRequestRow[];
  error?: string;
  backendMissing?: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('deletion_requests')
      .select('*')
      .eq('user_id', userId)
      .order('requested_at', { ascending: false })
      .limit(50);
    if (error) {
      return { data: [], error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
    }
    return { data: (data ?? []) as DeletionRequestRow[] };
  } catch (err) {
    return { data: [], error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }
}

/**
 * Insert a deletion request. The request RECORD is the real action — an operator
 * processes it within the legal window (confirm_by defaults to +7 days). We do
 * NOT delete user data client-side.
 */
export async function createDeletionRequest(
  userId: string,
  input: DeletionRequestInput,
): Promise<{ data: DeletionRequestRow | null; error?: string; backendMissing?: boolean }> {
  const parsed = deletionRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  }
  try {
    const row: Record<string, unknown> = {
      user_id: userId,
      scope: parsed.data.scope,
      data_categories: parsed.data.data_categories,
      status: 'pending',
    };
    if (parsed.data.reason && parsed.data.reason.trim()) {
      row.reason = parsed.data.reason.trim();
    }
    const { data, error } = await supabase
      .from('deletion_requests')
      .insert(row)
      .select('*')
      .single();
    if (error || !data) {
      return {
        data: null,
        error: error ? getErrorMessage(error) : 'No row returned',
        backendMissing: isBackendMissing(error),
      };
    }
    return { data: data as DeletionRequestRow };
  } catch (err) {
    return { data: null, error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }
}

/** Cancel a pending deletion request (sets status='cancelled'). */
export async function cancelDeletionRequest(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('deletion_requests')
      .update({ status: 'cancelled' })
      .eq('id', id);
    if (error) return { ok: false, error: getErrorMessage(error) };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err) };
  }
}

/* ═══ Processing restrictions (persisted via accessibility-prefs RPC) ═══ */

const RESTRICTIONS_PREF_KEY = 'privacy_restrictions';

function coerceRestrictions(raw: unknown): PrivacyRestrictions {
  const out: PrivacyRestrictions = { ...DEFAULT_RESTRICTIONS };
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    for (const k of RESTRICTION_KEYS) {
      if (typeof obj[k] === 'boolean') out[k] = obj[k] as boolean;
    }
  }
  return out;
}

/** Load the user's privacy restrictions from prefs.privacy_restrictions. */
export async function loadRestrictions(): Promise<{
  data: PrivacyRestrictions;
  error?: string;
  backendMissing?: boolean;
}> {
  try {
    const { data, error } = await supabase.rpc('get_my_accessibility_prefs');
    if (error) {
      return { data: { ...DEFAULT_RESTRICTIONS }, error: getErrorMessage(error), backendMissing: isBackendMissing(error) };
    }
    const prefs = (data ?? {}) as Record<string, unknown>;
    return { data: coerceRestrictions(prefs[RESTRICTIONS_PREF_KEY]) };
  } catch (err) {
    return { data: { ...DEFAULT_RESTRICTIONS }, error: getErrorMessage(err), backendMissing: isBackendMissing(err) };
  }
}

/**
 * Persist restrictions by merging into the existing prefs jsonb under
 * privacy_restrictions (read-modify-write so other accessibility prefs are kept).
 */
export async function saveRestrictions(
  next: PrivacyRestrictions,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { data: current, error: readErr } = await supabase.rpc('get_my_accessibility_prefs');
    if (readErr) return { ok: false, error: getErrorMessage(readErr) };

    const merged: Record<string, unknown> = {
      ...((current ?? {}) as Record<string, unknown>),
      [RESTRICTIONS_PREF_KEY]: next,
    };

    const { error: writeErr } = await supabase.rpc('save_my_accessibility_prefs', { prefs: merged });
    if (writeErr) return { ok: false, error: getErrorMessage(writeErr) };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err) };
  }
}

/* ═══ Import (Article 20 — receiving previously-exported data) ═══ */

/**
 * Schema of an IMKON export file's profile section. We accept ONLY our own
 * export shape; anything else is rejected honestly. All fields optional because
 * a user may export a partial scope.
 */
export const importProfileSchema = z.object({
  full_name: z.string().max(200).optional(),
  bio: z.string().max(2000).optional(),
  region: z.string().max(120).optional(),
  city: z.string().max(120).optional(),
  phone: z.string().max(40).optional(),
  date_of_birth: z.string().max(40).optional(),
  preferred_language: z.string().max(20).optional(),
  disability_category: z.string().max(120).optional(),
});
export type ImportProfile = z.infer<typeof importProfileSchema>;

/** Top-level export-file envelope produced by the data-export edge function. */
export const importEnvelopeSchema = z.object({
  imkon_export: z.literal(true),
  profile: importProfileSchema.optional(),
});

export interface ParsedImport {
  profile: ImportProfile;
  /** Fields present and importable. */
  fields: { key: keyof ImportProfile; value: string }[];
}

/**
 * Parse + validate a user-selected JSON file. Returns the importable profile
 * fields for a preview, or an honest error if the file is not a valid IMKON
 * export. Reads the file in the browser; no upload, no persistence here.
 */
export async function parseImportFile(file: File): Promise<{ data?: ParsedImport; error?: string }> {
  if (file.size > 5 * 1024 * 1024) {
    return { error: 'tooLarge' };
  }
  let text: string;
  try {
    text = await file.text();
  } catch {
    return { error: 'unreadable' };
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { error: 'notJson' };
  }
  const parsed = importEnvelopeSchema.safeParse(json);
  if (!parsed.success) {
    return { error: 'notImkonExport' };
  }
  const profile = parsed.data.profile ?? {};
  const fields = (Object.keys(profile) as (keyof ImportProfile)[])
    .filter((k) => typeof profile[k] === 'string' && (profile[k] as string).trim().length > 0)
    .map((k) => ({ key: k, value: profile[k] as string }));
  if (fields.length === 0) {
    return { error: 'noFields' };
  }
  return { data: { profile, fields } };
}

/**
 * Apply imported profile fields to user_profiles (upsert by id = auth uid).
 * Only the validated, present fields are written.
 */
export async function applyImportedProfile(
  userId: string,
  profile: ImportProfile,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = importProfileSchema.safeParse(profile);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid profile' };
  }
  const row: Record<string, unknown> = { id: userId };
  for (const [k, v] of Object.entries(parsed.data)) {
    if (typeof v === 'string' && v.trim()) row[k] = v.trim();
  }
  if (Object.keys(row).length === 1) {
    return { ok: false, error: 'noFields' };
  }
  try {
    const { error } = await supabase.from('user_profiles').upsert(row, { onConflict: 'id' });
    if (error) return { ok: false, error: getErrorMessage(error) };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err) };
  }
}
