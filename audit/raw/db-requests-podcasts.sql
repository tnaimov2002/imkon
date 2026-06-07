-- db-requests-podcasts.sql  (DRAFT — do NOT execute from the client)
-- Additive-only. Owning team to review + apply via migration.
--
-- Context: public.podcast_episodes is public-read but has NO client UPDATE policy,
-- so the browser cannot increment listen_count directly. podcastsApi.ts calls an
-- OPTIONAL RPC `increment_podcast_listen(p_episode_id uuid)` best-effort and silently
-- no-ops if the RPC is absent (feature-detect). This file is the additive draft that,
-- once applied, makes that increment real. Nothing else in the feature depends on it.

-- SECURITY DEFINER so it can bump a column the caller cannot UPDATE directly.
-- Bounded: only touches the single targeted, published episode; no row creation.
create or replace function public.increment_podcast_listen(p_episode_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.podcast_episodes
     set listen_count = coalesce(listen_count, 0) + 1
   where id = p_episode_id
     and is_published = true;
$$;

-- Allow both anonymous and authenticated listeners to record a play.
grant execute on function public.increment_podcast_listen(uuid) to anon, authenticated;

-- NOTE (anti-abuse, optional): this naive version allows repeated increments. If
-- inflation is a concern, gate behind a per-(user/session, episode, day) ledger table
-- and only increment on first play in a window. Not required for honest behavior —
-- the UI never displays a count it did not read from the DB.
