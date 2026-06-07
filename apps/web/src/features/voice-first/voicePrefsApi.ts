/**
 * voice-first feature service layer.
 *
 * Two responsibilities, both backed by real persistence:
 *
 *  1. Voice preferences  — load/save the user's voice persona, speech rate,
 *     TTS tier, confirm-actions flag, training-completed flag and the
 *     voice-first-enabled flag. These live alongside the rest of the
 *     accessibility preferences and are read/written through the existing
 *     get_my_accessibility_prefs / save_my_accessibility_prefs RPCs.
 *
 *     IMPORTANT (honest persistence): the live RPC currently maps a fixed set
 *     of accessibility columns and silently ignores any voice_* keys we send
 *     (the accessibility.user_preferences table has no voice columns yet — a
 *     migration is requested in audit/raw/shared-requests-voice-first.md).
 *     Until that lands we:
 *       - still SEND the voice keys to the RPC (forward-compatible, no error), and
 *       - mirror them to localStorage so calibration + trainingCompleted are
 *         genuinely persisted across reloads on the client.
 *     We READ voice keys back from the RPC when present (feature-detect), and
 *     fall back to the localStorage mirror, then to DEFAULT_VOICE_PREFS.
 *
 *  2. Telemetry — insert a row into public.voice_sessions on session start,
 *     update it on session end, and insert public.voice_commands rows per
 *     processed transcript. Both tables are user-scoped (RLS: auth.uid() =
 *     user_id) and not yet in generated types, so we use supabaseAny. All
 *     telemetry is silent-fail tolerant: it must never break the voice UX.
 */

import { supabase, supabaseAny } from '@/lib/supabase';
import {
  DEFAULT_VOICE_PREFS,
  type VoicePreferences,
  type VoicePersonality,
  type TTSTier,
  type VoiceIntentType,
} from '@imkon/voice-first';

const PERSONALITIES: readonly VoicePersonality[] = ['malika', 'botir', 'gulnora', 'shavkat', 'neutral'];
const TTS_TIERS: readonly TTSTier[] = ['browser', 'coqui', 'elevenlabs'];

const VOICE_PREFS_STORAGE_KEY = 'imkon_voice_prefs';
const A11Y_PREFS_STORAGE_KEY = 'imkon_accessibility_prefs';
const SPEECH_RATE_MIN = 0.5;
const SPEECH_RATE_MAX = 2.0;

function clampRate(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOICE_PREFS.speechRate;
  return Math.min(SPEECH_RATE_MAX, Math.max(SPEECH_RATE_MIN, value));
}

function asPersonality(value: unknown): VoicePersonality | null {
  return typeof value === 'string' && (PERSONALITIES as readonly string[]).includes(value)
    ? (value as VoicePersonality)
    : null;
}

function asTier(value: unknown): TTSTier | null {
  return typeof value === 'string' && (TTS_TIERS as readonly string[]).includes(value)
    ? (value as TTSTier)
    : null;
}

function asBool(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
}

/* ── localStorage mirror (real client-side persistence) ── */

function readVoicePrefsMirror(): Partial<VoicePreferences> {
  try {
    const raw = localStorage.getItem(VOICE_PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed && typeof parsed === 'object' ? (parsed as Partial<VoicePreferences>) : {};
  } catch {
    return {};
  }
}

function writeVoicePrefsMirror(prefs: VoicePreferences): void {
  try {
    localStorage.setItem(VOICE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* storage full/disabled — DB + in-memory still hold the value */
  }
}

/**
 * Extract voice preferences from a row returned by get_my_accessibility_prefs.
 * Accepts either flat voice_* columns or a nested `voice` object, so this is
 * forward-compatible with the requested migration regardless of which shape
 * the DB ends up exposing. Returns only the keys that were actually present.
 */
function extractVoicePrefsFromRow(row: Record<string, unknown> | null | undefined): Partial<VoicePreferences> {
  if (!row || typeof row !== 'object') return {};
  const nested = (row['voice'] && typeof row['voice'] === 'object')
    ? (row['voice'] as Record<string, unknown>)
    : {};
  const pick = (flat: string, camel: string): unknown =>
    row[flat] !== undefined ? row[flat] : nested[camel];

  const out: Partial<VoicePreferences> = {};

  const enabled = asBool(pick('voice_first_enabled', 'voiceFirstEnabled'));
  if (enabled !== null) out.voiceFirstEnabled = enabled;

  const wake = asBool(pick('wake_word_enabled', 'wakeWordEnabled'));
  if (wake !== null) out.wakeWordEnabled = wake;

  const personality = asPersonality(pick('voice_personality', 'personality'));
  if (personality) out.personality = personality;

  const rateRaw = pick('voice_speech_rate', 'speechRate');
  if (rateRaw !== undefined && rateRaw !== null) out.speechRate = clampRate(Number(rateRaw));

  const tier = asTier(pick('tts_tier', 'ttsTier'));
  if (tier) out.ttsTier = tier;

  const confirm = asBool(pick('voice_confirm_actions', 'confirmActions'));
  if (confirm !== null) out.confirmActions = confirm;

  const training = asBool(pick('voice_training_completed', 'trainingCompleted'));
  if (training !== null) out.trainingCompleted = training;

  return out;
}

/**
 * Load the effective voice preferences for the signed-in user.
 *
 * Precedence: DB row (if voice keys present) > localStorage mirror > defaults.
 * Never throws — on any failure it degrades to the mirror/defaults so the
 * voice layer always has a usable config.
 */
export async function loadVoicePrefs(): Promise<VoicePreferences> {
  const mirror = readVoicePrefsMirror();
  let fromDb: Partial<VoicePreferences> = {};

  try {
    const { data, error } = await supabaseAny.rpc('get_my_accessibility_prefs');
    if (!error && data && typeof data === 'object') {
      fromDb = extractVoicePrefsFromRow(data as Record<string, unknown>);
    }
  } catch {
    /* offline / RPC unavailable — fall back to mirror + defaults */
  }

  return {
    ...DEFAULT_VOICE_PREFS,
    ...mirror,
    ...fromDb,
  };
}

/**
 * Persist voice preferences.
 *
 * Writes to the localStorage mirror immediately (guaranteed client-side
 * persistence) and forwards the full accessibility-prefs payload — with the
 * existing non-voice columns preserved and voice_* keys added — to
 * save_my_accessibility_prefs. The RPC ignores unknown keys today and will
 * persist them once the requested migration lands. Returns whether the DB
 * write succeeded; the caller can surface a toast on failure but the local
 * mirror keeps the user's choices either way.
 */
export async function saveVoicePrefs(prefs: VoicePreferences): Promise<{ dbPersisted: boolean }> {
  writeVoicePrefsMirror(prefs);

  // Preserve existing accessibility columns so we don't clobber them when the
  // RPC re-inserts the full row. Read the current row first; fall back to the
  // localStorage accessibility mirror that useAccessibility maintains.
  let base: Record<string, unknown> = {};
  try {
    const { data } = await supabaseAny.rpc('get_my_accessibility_prefs');
    if (data && typeof data === 'object') base = data as Record<string, unknown>;
  } catch {
    /* ignore — fall back to local mirror below */
  }
  if (Object.keys(base).length === 0) {
    try {
      const raw = localStorage.getItem(A11Y_PREFS_STORAGE_KEY);
      if (raw) base = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      /* ignore */
    }
  }

  const payload = {
    ...base,
    voice_first_enabled: prefs.voiceFirstEnabled,
    wake_word_enabled: prefs.wakeWordEnabled,
    voice_personality: prefs.personality,
    voice_speech_rate: prefs.speechRate,
    tts_tier: prefs.ttsTier,
    voice_confirm_actions: prefs.confirmActions,
    voice_training_completed: prefs.trainingCompleted,
  };

  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return { dbPersisted: false };
    const { error } = await supabaseAny.rpc('save_my_accessibility_prefs', { prefs: payload });
    return { dbPersisted: !error };
  } catch {
    return { dbPersisted: false };
  }
}

/* ══════════════════════════════════════════════════════════════
   Telemetry — voice_sessions / voice_commands (silent-fail tolerant)
   ══════════════════════════════════════════════════════════════ */

export interface StartSessionInput {
  userId: string;
  language: string;
  ttsTier: TTSTier;
  personality: VoicePersonality;
}

/**
 * Insert a voice_sessions row. Returns the new session id, or null on any
 * failure (telemetry must never block the user from speaking).
 */
export async function startVoiceSession(input: StartSessionInput): Promise<string | null> {
  try {
    const { data, error } = await supabaseAny
      .from('voice_sessions')
      .insert({
        user_id: input.userId,
        language: input.language,
        tts_tier: input.ttsTier,
        voice_personality: input.personality,
      })
      .select('id')
      .single();
    if (error || !data) return null;
    return (data as { id: string }).id;
  } catch {
    return null;
  }
}

export interface EndSessionInput {
  sessionId: string;
  commandsCount: number;
  successfulIntents: number;
  failedIntents: number;
  avgConfidence: number;
}

/** Close out a voice_sessions row with aggregate counters. Silent-fail. */
export async function endVoiceSession(input: EndSessionInput): Promise<void> {
  try {
    await supabaseAny
      .from('voice_sessions')
      .update({
        ended_at: new Date().toISOString(),
        commands_count: input.commandsCount,
        successful_intents: input.successfulIntents,
        failed_intents: input.failedIntents,
        avg_confidence: Number(input.avgConfidence.toFixed(3)),
      })
      .eq('id', input.sessionId);
  } catch {
    /* ignore */
  }
}

export interface LogCommandInput {
  sessionId: string | null;
  userId: string;
  transcript: string;
  detectedIntent: VoiceIntentType | null;
  confidence: number;
  targetUrl: string | null;
  parameters: Record<string, string | number | boolean>;
  executionSuccess: boolean;
  executionError: string | null;
  latencyMs: number;
}

/** Insert a voice_commands telemetry row. Silent-fail. */
export async function logVoiceCommand(input: LogCommandInput): Promise<void> {
  try {
    await supabaseAny.from('voice_commands').insert({
      session_id: input.sessionId,
      user_id: input.userId,
      transcript: input.transcript,
      detected_intent: input.detectedIntent,
      confidence: Number(input.confidence.toFixed(3)),
      target_url: input.targetUrl,
      parameters: input.parameters,
      execution_success: input.executionSuccess,
      execution_error: input.executionError,
      latency_ms: Math.max(0, Math.round(input.latencyMs)),
    });
  } catch {
    /* ignore */
  }
}
