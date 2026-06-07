/**
 * IMKON Bogʻi (Garden) data layer.
 *
 * Honest scope:
 *  - Mood entries are REAL: written to mh_mood_entries (RLS-scoped, user_id =
 *    auth.uid()). This is the page's genuine therapeutic value.
 *  - Sensory mode is persisted to the REAL accessibility preferences via the
 *    save_my_accessibility_prefs RPC, mapping each mode onto the actual columns
 *    that exist (reduce_motion, hide_distracting_elements, high_contrast_mode,
 *    simple_language_mode). We merge over the current row so unrelated prefs are
 *    never clobbered.
 *  - Garden progress (plants / streak / sessions / minutes) has NO dedicated
 *    table and acc_usage_telemetry has no jsonb payload column to hold it, so it
 *    is persisted in localStorage (see gardenProgress.ts) with an explicit
 *    honest scope note in the UI. A table request is recorded in
 *    audit/raw/shared-requests-garden.md. Each completed session is ALSO logged
 *    (best-effort) to acc_usage_telemetry as a real activity record.
 *
 * Tables / RPCs used:
 *  - mh_mood_entries              (insert: own rows, mood_score 1..7 CHECK)
 *  - save_my_accessibility_prefs  (RPC: upsert own accessibility prefs)
 *  - get_my_accessibility_prefs   (RPC: read own accessibility prefs)
 *  - acc_usage_telemetry          (insert: own feature-use record, best effort)
 *  - notifications                (insert: honest "notify me" interest signal)
 */

import { supabase, supabaseAny } from '@/lib/supabase';

/* ── Mood ── */

export interface NewGardenMood {
  user_id: string;
  mood_score: number; // 1..5 (within the 1..7 DB CHECK)
  mood_emoji: string;
  notes?: string;
}

export async function insertGardenMood(
  payload: NewGardenMood,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('mh_mood_entries').insert(payload);
  return { ok: !error, error: error?.message ?? null };
}

/* ── Sensory mode → real accessibility preferences ── */

export type SensoryMode =
  | 'default'
  | 'autism'
  | 'adhd'
  | 'photophobia'
  | 'anxiety'
  | 'sensory';

/**
 * Concrete accessibility-pref deltas applied for each sensory mode. Only fields
 * that genuinely exist on accessibility.user_preferences are touched; this is
 * what makes the selection have a real, persisted effect rather than cosmetic
 * local state.
 */
export const SENSORY_MODE_PREFS: Record<SensoryMode, Record<string, unknown>> = {
  default: {
    reduce_motion: false,
    hide_distracting_elements: false,
    high_contrast_mode: 'off',
    simple_language_mode: false,
  },
  autism: {
    reduce_motion: true,
    hide_distracting_elements: true,
    high_contrast_mode: 'off',
    simple_language_mode: true,
  },
  adhd: {
    reduce_motion: false,
    hide_distracting_elements: true,
    high_contrast_mode: 'off',
    simple_language_mode: false,
  },
  photophobia: {
    reduce_motion: true,
    hide_distracting_elements: false,
    high_contrast_mode: 'soft',
    simple_language_mode: false,
  },
  anxiety: {
    reduce_motion: true,
    hide_distracting_elements: true,
    high_contrast_mode: 'off',
    simple_language_mode: false,
  },
  sensory: {
    reduce_motion: true,
    hide_distracting_elements: true,
    high_contrast_mode: 'soft',
    simple_language_mode: true,
  },
};

/**
 * Read the user's current accessibility prefs and derive which sensory mode (if
 * any) they correspond to. Returns null when the row does not match a known
 * preset — the caller then shows "default" without lying about a match.
 */
export async function loadSensoryMode(): Promise<SensoryMode | null> {
  try {
    const { data, error } = await supabaseAny.rpc('get_my_accessibility_prefs');
    if (error || !data || typeof data !== 'object') return null;
    const row = data as Record<string, unknown>;
    const entries = Object.entries(SENSORY_MODE_PREFS) as [SensoryMode, Record<string, unknown>][];
    for (const [mode, prefs] of entries) {
      const matches = Object.entries(prefs).every(([k, v]) => row[k] === v);
      if (matches) return mode;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Persist the chosen sensory mode by merging its pref deltas over the user's
 * current accessibility row, then forwarding the full payload to the RPC. We
 * read the current row first so unrelated columns (TTS, voice, font size, etc.)
 * are preserved. Returns whether the DB write succeeded.
 */
export async function saveSensoryMode(
  mode: SensoryMode,
): Promise<{ ok: boolean; error: string | null }> {
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) return { ok: false, error: 'auth' };

    let base: Record<string, unknown> = {};
    try {
      const { data } = await supabaseAny.rpc('get_my_accessibility_prefs');
      if (data && typeof data === 'object') base = data as Record<string, unknown>;
    } catch {
      /* no existing row — proceed with deltas only */
    }

    const payload = { ...base, ...SENSORY_MODE_PREFS[mode] };
    const { error } = await supabaseAny.rpc('save_my_accessibility_prefs', { prefs: payload });
    return { ok: !error, error: error?.message ?? null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'unknown' };
  }
}

/* ── Completed-session telemetry (best effort, never blocks the UI) ── */

export async function logGardenSession(
  userId: string,
  context: string,
): Promise<void> {
  try {
    await supabaseAny.from('acc_usage_telemetry').insert({
      user_id: userId,
      feature_used: 'garden',
      context,
      success: true,
      used_at: new Date().toISOString(),
    });
  } catch {
    /* telemetry is non-critical — silent fail */
  }
}

/* ── Group sessions interest signal (no membership table — honest notify) ── */

export async function requestGroupInterest(
  userId: string,
  title: string,
  body: string,
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabaseAny.from('notifications').insert({
    user_id: userId,
    title,
    body,
    type: 'info',
    is_read: false,
    action_url: '/dashboard/garden',
  });
  return { ok: !error, error: error?.message ?? null };
}
