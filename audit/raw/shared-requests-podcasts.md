# Shared Requests — `podcasts` feature

These changes live OUTSIDE the `podcasts` feature folder / `podcasts` i18n namespace and must
be applied by the owning team via migration. The feature code TOLERATES their absence: it
falls back to per-device `localStorage` favorites and a best-effort listen-count RPC that
silently no-ops when missing. No fabricated success or data is shown.

Live schema (verified): `public.podcast_episodes` (public-read, 5 seeded rows). `audio_url`
values are `example.com` placeholders (not playable). No subscriptions/favorites tables exist.

---

## 1. Server-backed podcast favorites (OPTIONAL — enables cross-device sync)

Currently favorites are device-local (`localStorage` key `imkon.podcasts.favorites.v1`) with
an honest "Saved on this device." note. To sync across devices, add a per-user table:

```sql
create table if not exists public.podcast_favorites (
  user_id     uuid not null references auth.users(id) on delete cascade,
  episode_id  uuid not null references public.podcast_episodes(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, episode_id)
);
alter table public.podcast_favorites enable row level security;

create policy podcast_favorites_select_own on public.podcast_favorites
  for select using (user_id = auth.uid());
create policy podcast_favorites_insert_own on public.podcast_favorites
  for insert with check (user_id = auth.uid());
create policy podcast_favorites_delete_own on public.podcast_favorites
  for delete using (user_id = auth.uid());
```

When this exists, `useFavorites.ts` can be extended (additively) to read/write the table for
authenticated users and keep `localStorage` as the anonymous fallback.

## 2. Real subscriptions feed (OPTIONAL)

There is no `podcast_subscriptions` table, so the "Notify me about new episodes" action
records a personal `notifications` row and the UI says "you'll be notified" (honest). If a
real subscription/feed is desired, add a `podcast_subscriptions(user_id, created_at)` table
with owner-scoped RLS, plus a server job that fans out a `notifications` row per subscriber
when a new episode is published.

## 3. Transcripts (CONTENT)

`podcast_episodes.transcript` exists but is null for all seeded rows; the UI honestly shows
"transcript not available". Populating this column (or adding a captions/VTT URL column) would
let the player surface real transcripts/captions. No code change required to start showing
them once `transcript` is non-null.
