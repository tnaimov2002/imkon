/**
 * gamingApi.ts — Centralized data layer for the IMKON adaptive gaming surface.
 *
 * Replaces the previous fully-mocked page (10 invented games, fake tournaments,
 * a fabricated gamer profile with 156 games / 89 hours / 67% win rate) with REAL
 * reads and writes against production tables. Nothing here invents a game, a
 * session, a score or a tournament.
 *
 * Backing objects (all live in production):
 *   - public.games          → catalogue (RLS: public read where is_active=true).
 *                             4 seeded accessible games; every seeded `url` is
 *                             NULL → honest "launching soon" state.
 *   - public.game_sessions  → the user's own play sessions (RLS: own CRUD,
 *                             user_id = auth.uid()). Per-user stats derive from
 *                             these rows (honest zeros when none exist).
 *
 * Input-method preference is persisted via the platform-wide accessibility RPC
 * `save_my_accessibility_prefs` (the `preferred_input_method` field already
 * exists in prefs) — handled by the page through the shared useAccessibility
 * hook, not duplicated here.
 *
 * Tournaments: there is no tournaments table. Rather than fabricate brackets and
 * prize pools, the UI shows an honest "no tournaments scheduled" empty state. A
 * dedicated table is noted in the shared/db request drafts.
 */
import { supabaseAny } from '@/lib/supabase';
import type { LocalizedText } from './localized';

// ─── Dev-only logger (no console.* in production) ───────
const isDev = Boolean(import.meta.env?.DEV);
function logError(scope: string, err: unknown): void {
  if (isDev) {
    console.error(`[gaming:${scope}]`, err);
  }
}

function errMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}

/* ── Result envelope ── */

export interface Result<T> {
  data: T;
  error: string | null;
}

/* ── Row types (mirror the table columns) ── */

export interface GameRow {
  id: string;
  slug: string;
  name: LocalizedText | null;
  description: LocalizedText | null;
  category: string;
  accessibility_features: string[] | null;
  platform: string[] | null;
  /** NULL when the game is not yet playable → honest "launching soon". */
  url: string | null;
  is_active: boolean;
  created_at: string | null;
}

export interface GameSessionRow {
  id: string;
  game_id: string;
  score: number | null;
  duration_seconds: number | null;
  played_at: string;
}

export interface GamingStats {
  /** Total real sessions recorded for the user. */
  gamesPlayed: number;
  /** Total play time across sessions, in whole minutes. */
  minutesPlayed: number;
  /** Distinct games the user has actually played. */
  distinctGames: number;
  /** Best score recorded, or null when no scored sessions exist. */
  bestScore: number | null;
}

/* ── Catalogue ── */

/**
 * List active, accessible games (table: public.games, public read).
 * Optional category filter. Seeded rows have NULL urls; the UI renders an honest
 * "launching soon" badge for those rather than a dead Play link.
 */
export async function listGames(category?: string): Promise<Result<GameRow[]>> {
  try {
    let query = supabaseAny
      .from('games')
      .select(
        'id,slug,name,description,category,accessibility_features,platform,url,is_active,created_at',
      )
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;
    return { data: (Array.isArray(data) ? data : []) as GameRow[], error: null };
  } catch (err) {
    logError('listGames', err);
    return { data: [], error: errMessage(err) };
  }
}

/* ── Sessions ── */

/**
 * Record a real play session when the user launches a game.
 *
 * RLS scopes inserts to auth.uid(); the caller must be authenticated. We record
 * the launch with score=null and duration=null (the catalogue games are external
 * links, so the platform cannot observe in-game score/time). This is honest: the
 * row proves the user launched the game, nothing more.
 */
export async function recordSession(params: {
  userId: string;
  gameId: string;
  score?: number | null;
  durationSeconds?: number | null;
}): Promise<Result<{ id: string }>> {
  try {
    const { data, error } = await supabaseAny
      .from('game_sessions')
      .insert({
        user_id: params.userId,
        game_id: params.gameId,
        score: params.score ?? null,
        duration_seconds: params.durationSeconds ?? null,
      })
      .select('id')
      .single();

    if (error) throw error;
    return { data: { id: (data as { id: string }).id }, error: null };
  } catch (err) {
    logError('recordSession', err);
    return { data: { id: '' }, error: errMessage(err) };
  }
}

/**
 * Fetch the current user's own sessions (RLS: user_id = auth.uid()).
 * Returns [] for anon/unauthenticated callers — never fabricated history.
 */
export async function listMySessions(limit = 100): Promise<Result<GameSessionRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('game_sessions')
      .select('id,game_id,score,duration_seconds,played_at')
      .order('played_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return { data: (Array.isArray(data) ? data : []) as GameSessionRow[], error: null };
  } catch (err) {
    logError('listMySessions', err);
    return { data: [], error: errMessage(err) };
  }
}

/** Derive honest per-user stats from real session rows (zeros when none). */
export function computeStats(sessions: GameSessionRow[]): GamingStats {
  const distinct = new Set<string>();
  let totalSeconds = 0;
  let best: number | null = null;

  for (const s of sessions) {
    distinct.add(s.game_id);
    if (typeof s.duration_seconds === 'number') totalSeconds += s.duration_seconds;
    if (typeof s.score === 'number') {
      best = best === null ? s.score : Math.max(best, s.score);
    }
  }

  return {
    gamesPlayed: sessions.length,
    minutesPlayed: Math.round(totalSeconds / 60),
    distinctGames: distinct.size,
    bestScore: best,
  };
}
