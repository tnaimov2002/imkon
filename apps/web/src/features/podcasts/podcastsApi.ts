/**
 * IMKON Podcasts data layer.
 *
 * Reads are public (RLS: `podcast_episodes` SELECT where is_published = true,
 * granted to the `public` role — no auth required). Write-style actions
 * (subscribe, contributor interest) are recorded as real, persisted personal
 * notifications, which are the only podcast-adjacent rows the schema and RLS
 * actually allow an end user to create (`notifications` insert is gated by
 * with_check user_id = auth.uid()).
 *
 * Honesty notes (IMKON canon — no fabricated data/success):
 *  - Seeded `audio_url` values are example.com placeholders and are NOT
 *    playable. The player attempts to load the real URL and surfaces an honest
 *    "audio is being uploaded" state on error rather than faking playback.
 *  - There is no podcast_subscriptions table and no transcripts in the seed,
 *    so subscribe/contributor actions persist notifications and the UI shows
 *    honest "team will follow up" / "transcript not available" copy.
 *  - listen_count cannot be incremented from the anon/auth client (no UPDATE
 *    policy on podcast_episodes). We attempt an optional RPC and silently
 *    ignore absence/failure (feature-detect). See
 *    audit/raw/db-requests-podcasts.sql for the additive RPC draft.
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

/* ── Row types (mirror public.podcast_episodes columns) ── */

export interface EpisodeRow {
  id: string;
  title: string;
  description: string | null;
  audio_url: string;
  transcript: string | null;
  duration_seconds: number | null;
  speaker_name: string | null;
  category: string | null;
  tags: string[] | null;
  listen_count: number | null;
  is_published: boolean | null;
  published_at: string | null;
  created_at: string | null;
}

/* ── Episode reads (public) ── */

export async function fetchEpisodes(): Promise<Result<EpisodeRow[]>> {
  try {
    const { data, error } = await supabaseAny
      .from('podcast_episodes')
      .select(
        'id, title, description, audio_url, transcript, duration_seconds, speaker_name, category, tags, listen_count, is_published, published_at, created_at',
      )
      .eq('is_published', true)
      .order('published_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: (data as EpisodeRow[]) ?? [], error: null };
  } catch (e) {
    return { data: [], error: errMessage(e) };
  }
}

/* ── listen_count increment (best-effort, feature-detected) ── */

/**
 * Attempt to record a listen via an optional server RPC. The anon/auth client
 * cannot UPDATE podcast_episodes directly (no UPDATE RLS policy), so this is a
 * pure best-effort call: if the RPC does not exist or errors, we swallow it
 * silently and never surface a fabricated count to the user.
 */
export async function recordListen(episodeId: string): Promise<void> {
  if (!z.string().uuid().safeParse(episodeId).success) return;
  try {
    await supabaseAny.rpc('increment_podcast_listen', { p_episode_id: episodeId });
  } catch {
    // Feature-detect: RPC absent or failed — silent, no user-facing claim.
  }
}

/* ── Subscribe (persisted notification) ── */

const subscribeSchema = z.object({
  user_id: z.string().uuid(),
  /** Pre-built localized strings keep the service i18n-agnostic. */
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(500),
});

export type SubscribePayload = z.infer<typeof subscribeSchema>;

/**
 * Record a podcast subscription request as a real, persisted personal
 * notification. There is no subscriptions table in the schema, so the UI
 * should surface "you'll be notified about new episodes" honestly rather than
 * claiming a feed subscription.
 */
export async function subscribePodcasts(payload: SubscribePayload): Promise<Result<boolean>> {
  const parsed = subscribeSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { error } = await supabaseAny.from('notifications').insert({
      user_id: parsed.data.user_id,
      title: parsed.data.title,
      body: parsed.data.body,
      type: 'podcast_subscribe',
      is_read: false,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}

/* ── Contributor / creator interest (persisted notification) ── */

const contributorSchema = z.object({
  user_id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(800),
});

export type ContributorPayload = z.infer<typeof contributorSchema>;

/**
 * Record contributor / "I want to create a podcast" interest as a real,
 * persisted notification. The platform has no self-serve podcast publishing,
 * so the UI surfaces an honest "the team will contact you" message.
 */
export async function registerContributorInterest(
  payload: ContributorPayload,
): Promise<Result<boolean>> {
  const parsed = contributorSchema.safeParse(payload);
  if (!parsed.success) {
    return { data: false, error: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  try {
    const { error } = await supabaseAny.from('notifications').insert({
      user_id: parsed.data.user_id,
      title: parsed.data.title,
      body: parsed.data.body,
      type: 'podcast_contributor_interest',
      is_read: false,
    });
    return { data: !error, error: error?.message ?? null };
  } catch (e) {
    return { data: false, error: errMessage(e) };
  }
}
