/**
 * emotionApi — real data layer for the privacy-critical Emotion-Aware surface.
 *
 * Every read/write hits Supabase through the `public.emo_*` security_invoker
 * bridge views (see audit/raw/db-requests-emotion-aware.sql). Nothing is
 * fabricated:
 *   - Config is loaded from emo_user_config on mount. When no row exists the
 *     UI uses an HONEST default of everything OFF (no detection runs).
 *   - Saving config is a real upsert scoped to auth.uid() = user_id by RLS.
 *   - Delete-my-data issues real DELETEs against every emo_* table the user
 *     owns (children before parents to respect the FK).
 *   - Export reads the user's real rows and returns them for a JSON Blob.
 *   - Inferences / adaptations are read straight from their tables. No model
 *     currently runs, so these are expected to be empty — the UI says so
 *     honestly rather than inventing states.
 *
 * Feature-detect: when the bridge view is not provisioned (PostgREST 42P01 /
 * PGRST205) we return backendMissing=true so the UI renders an honest
 * "detection backend not yet provisioned" state instead of a hard error.
 */
import { z } from 'zod';
import { supabaseAny } from '@/lib/supabase';

/* ── Detection sources ──
 * The three privacy-sensitive sources the mission calls out plus the two
 * permissionless ones the original UI listed. `safe` sources need no device
 * permission; the others require explicit opt-in.
 */
export type EmotionSource =
  | 'behavior'
  | 'time'
  | 'text'
  | 'camera'
  | 'voice';

export const EMOTION_SOURCES: readonly EmotionSource[] = [
  'behavior',
  'time',
  'text',
  'camera',
  'voice',
] as const;

/** Sources that require an explicit device/data permission. */
const SENSITIVE_SOURCES: ReadonlySet<EmotionSource> = new Set([
  'text',
  'camera',
  'voice',
]);

export function isSensitiveSource(source: EmotionSource): boolean {
  return SENSITIVE_SOURCES.has(source);
}

/* ── Domain types ── */

export interface EmotionConfig {
  enabled: boolean;
  enabledSources: EmotionSource[];
  cameraPermission: boolean;
  microphonePermission: boolean;
  dataRetentionDays: number;
  lastCalibratedAt: string | null;
  createdAt: string | null;
}

export interface StateInferenceRow {
  id: string;
  user_id: string;
  inferred_state: string | null;
  state_probabilities: unknown;
  confidence: number | null;
  contributing_signals: unknown;
  adaptations_applied: unknown;
  user_corrected: boolean | null;
  user_correction: string | null;
  context_url: string | null;
  inferred_at: string | null;
}

export interface AdaptationRow {
  id: string;
  user_id: string;
  adaptation_type: string | null;
  reason: string | null;
  user_accepted: boolean | null;
  user_feedback: string | null;
  applied_at: string | null;
}

/** Honest default: detection OFF, no sources, no permissions. */
export const DEFAULT_CONFIG: EmotionConfig = {
  enabled: false,
  enabledSources: [],
  cameraPermission: false,
  microphonePermission: false,
  dataRetentionDays: 30,
  lastCalibratedAt: null,
  createdAt: null,
};

const DEFAULT_RETENTION_DAYS = 30;

/* ── Validation (system boundary) ── */

const configSchema = z.object({
  enabled: z.boolean(),
  enabledSources: z.array(z.enum(['behavior', 'time', 'text', 'camera', 'voice'])),
  cameraPermission: z.boolean(),
  microphonePermission: z.boolean(),
  dataRetentionDays: z.number().int().min(1).max(365),
});

export type ConfigInput = z.infer<typeof configSchema>;

/* ── Result envelopes ── */

export interface Result<T> {
  data: T;
  error: string | null;
  backendMissing: boolean;
}

export interface MutationResult {
  ok: boolean;
  error: string | null;
  backendMissing: boolean;
}

/* ── Error helpers ── */

interface PgError {
  message?: string;
  code?: string;
}

function isMissingTable(err: PgError | null): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    (typeof err.message === 'string' && /does not exist|schema cache/i.test(err.message))
  );
}

function errMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'Unknown error';
}

/* ── Config: load ── */

interface ConfigRow {
  user_id: string;
  enabled: boolean | null;
  enabled_sources: string[] | null;
  camera_permission: boolean | null;
  microphone_permission: boolean | null;
  data_retention_days: number | null;
  last_calibrated_at: string | null;
  created_at: string | null;
}

function rowToConfig(row: ConfigRow): EmotionConfig {
  const sources = (row.enabled_sources ?? []).filter(
    (s): s is EmotionSource => (EMOTION_SOURCES as readonly string[]).includes(s),
  );
  return {
    enabled: row.enabled ?? false,
    enabledSources: sources,
    cameraPermission: row.camera_permission ?? false,
    microphonePermission: row.microphone_permission ?? false,
    dataRetentionDays: row.data_retention_days ?? DEFAULT_RETENTION_DAYS,
    lastCalibratedAt: row.last_calibrated_at,
    createdAt: row.created_at,
  };
}

/**
 * Load the user's config. Returns DEFAULT_CONFIG (everything OFF) when no row
 * exists — that is the honest, privacy-preserving default, not an error.
 */
export async function loadConfig(userId: string): Promise<Result<EmotionConfig>> {
  try {
    const { data, error } = await supabaseAny
      .from('emo_user_config')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      return {
        data: DEFAULT_CONFIG,
        error: error.message,
        backendMissing: isMissingTable(error),
      };
    }
    if (!data) {
      return { data: DEFAULT_CONFIG, error: null, backendMissing: false };
    }
    return { data: rowToConfig(data as ConfigRow), error: null, backendMissing: false };
  } catch (err) {
    return { data: DEFAULT_CONFIG, error: errMessage(err), backendMissing: false };
  }
}

/* ── Config: save (upsert) ── */

export async function saveConfig(
  userId: string,
  input: ConfigInput,
): Promise<MutationResult> {
  const parsed = configSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid config', backendMissing: false };
  }
  const v = parsed.data;
  try {
    const row: Record<string, unknown> = {
      user_id: userId,
      enabled: v.enabled,
      enabled_sources: v.enabledSources,
      camera_permission: v.cameraPermission,
      microphone_permission: v.microphonePermission,
      data_retention_days: v.dataRetentionDays,
    };
    const { error } = await supabaseAny
      .from('emo_user_config')
      .upsert(row, { onConflict: 'user_id' });
    if (error) {
      return { ok: false, error: error.message, backendMissing: isMissingTable(error) };
    }
    return { ok: true, error: null, backendMissing: false };
  } catch (err) {
    return { ok: false, error: errMessage(err), backendMissing: false };
  }
}

/* ── Reads: inferences + adaptations ── */

export async function fetchInferences(
  userId: string,
  limit = 50,
): Promise<Result<StateInferenceRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('emo_state_inferences')
      .select('*')
      .eq('user_id', userId)
      .order('inferred_at', { ascending: false })
      .limit(limit);
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as StateInferenceRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

export async function fetchAdaptations(
  userId: string,
  limit = 100,
): Promise<Result<AdaptationRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('emo_adaptations_log')
      .select('*')
      .eq('user_id', userId)
      .order('applied_at', { ascending: false })
      .limit(limit);
    if (error) {
      return { data: [], error: error.message, backendMissing: isMissingTable(error) };
    }
    return { data: (data ?? []) as AdaptationRow[], error: null, backendMissing: false };
  } catch (err) {
    return { data: [], error: errMessage(err), backendMissing: false };
  }
}

/* ── Export: real JSON of the user's own rows ── */

export interface EmotionExport {
  exportedAt: string;
  userId: string;
  config: EmotionConfig;
  inferences: StateInferenceRow[];
  adaptations: AdaptationRow[];
}

export async function buildExport(userId: string): Promise<Result<EmotionExport | null>> {
  try {
    const [cfg, inf, adp] = await Promise.all([
      loadConfig(userId),
      fetchInferences(userId, 1000),
      fetchAdaptations(userId, 1000),
    ]);
    const backendMissing = cfg.backendMissing || inf.backendMissing || adp.backendMissing;
    const firstErr = cfg.error ?? inf.error ?? adp.error;
    if (backendMissing) {
      return { data: null, error: firstErr, backendMissing: true };
    }
    const payload: EmotionExport = {
      exportedAt: new Date().toISOString(),
      userId,
      config: cfg.data,
      inferences: inf.data,
      adaptations: adp.data,
    };
    return { data: payload, error: firstErr, backendMissing: false };
  } catch (err) {
    return { data: null, error: errMessage(err), backendMissing: false };
  }
}

/* ── Delete: real removal of all the user's emotion data ── */

/**
 * Permanently delete every emotion-aware row the user owns. Children
 * (user_feedback → state_inferences) are removed before parents to satisfy the
 * FK, then config last. RLS guarantees only the caller's rows are touched.
 */
export async function deleteAllData(userId: string): Promise<MutationResult> {
  try {
    // 1. feedback (references inferences)
    const fb = await supabaseAny.from('emo_user_feedback').delete().eq('user_id', userId);
    if (fb.error && !isMissingTable(fb.error)) {
      return { ok: false, error: fb.error.message, backendMissing: false };
    }
    if (fb.error && isMissingTable(fb.error)) {
      return { ok: false, error: fb.error.message, backendMissing: true };
    }

    // 2. inferences
    const inf = await supabaseAny.from('emo_state_inferences').delete().eq('user_id', userId);
    if (inf.error) {
      return { ok: false, error: inf.error.message, backendMissing: isMissingTable(inf.error) };
    }

    // 3. adaptations
    const adp = await supabaseAny.from('emo_adaptations_log').delete().eq('user_id', userId);
    if (adp.error) {
      return { ok: false, error: adp.error.message, backendMissing: isMissingTable(adp.error) };
    }

    // 4. config
    const cfg = await supabaseAny.from('emo_user_config').delete().eq('user_id', userId);
    if (cfg.error) {
      return { ok: false, error: cfg.error.message, backendMissing: isMissingTable(cfg.error) };
    }

    return { ok: true, error: null, backendMissing: false };
  } catch (err) {
    return { ok: false, error: errMessage(err), backendMissing: false };
  }
}

/* ── Helper: trigger a JSON Blob download in the browser ── */

export function downloadJson(payload: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
