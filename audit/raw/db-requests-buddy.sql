-- ============================================================================
-- db-requests-buddy.sql  (DRAFT — DO NOT EXECUTE as part of this task)
-- Feature: buddy  (/dashboard/buddy)
--
-- The buddy feature was wired to the EXISTING live schema only (additive-only,
-- no DDL executed). Several concepts were intentionally persisted into existing
-- columns as a stop-gap because no dedicated table exists yet. This file drafts
-- the proper tables so a future migration can promote those stop-gaps to
-- first-class storage. All statements below are idempotent-ish drafts for review.
--
-- Stop-gaps currently in production (see apps/web/src/features/buddy/lib/buddyApi.ts):
--   1. "Become a buddy" application  -> stored in buddy_matches.notes as
--      { kind:'buddy_application_v1', application:{ bio, helpAreas, eligibilityConfirmed } }
--      on a row with match_type='mentorship', buddy_id = applicant.
--   2. Check-in history              -> stored in buddy_matches.notes as
--      { kind:'buddy_checkins_v1', items:[{ id, date, durationMinutes,
--        moodBefore, moodAfter, topics[], note }] } on the active match row.
--   3. Circle capacity              -> a fixed soft cap (CIRCLE_CAPACITY=8) in the
--      client, because public.chapters has no capacity column.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. buddy_applications — promote the notes-embedded application to its own table
-- ----------------------------------------------------------------------------
create table if not exists public.buddy_applications (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  bio                text not null check (char_length(bio) between 20 and 2000),
  help_areas         text[] not null default '{}',
  eligibility_confirmed boolean not null default false,
  training_completed  boolean not null default false,
  intro_video_path   text,                                   -- storage object path (future video upload)
  status             text not null default 'pending'
                       check (status in ('pending','approved','rejected','withdrawn')),
  reviewed_by        uuid references auth.users (id),
  reviewed_at        timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create unique index if not exists buddy_applications_one_open_per_user
  on public.buddy_applications (user_id)
  where status = 'pending';

alter table public.buddy_applications enable row level security;

-- Applicant can read / create / withdraw their own application.
create policy buddy_applications_select_own
  on public.buddy_applications for select
  using (auth.uid() = user_id);

create policy buddy_applications_insert_own
  on public.buddy_applications for insert
  with check (auth.uid() = user_id);

create policy buddy_applications_update_own
  on public.buddy_applications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- ----------------------------------------------------------------------------
-- 2. buddy_check_ins — promote the notes-embedded check-in log to its own table
-- ----------------------------------------------------------------------------
create table if not exists public.buddy_check_ins (
  id               uuid primary key default gen_random_uuid(),
  match_id         uuid not null references public.buddy_matches (id) on delete cascade,
  created_by       uuid not null references auth.users (id) on delete cascade,
  occurred_at      timestamptz not null default now(),
  duration_minutes integer not null check (duration_minutes between 1 and 600),
  mood_before      smallint not null check (mood_before between 1 and 5),
  mood_after       smallint not null check (mood_after between 1 and 5),
  topics           text[] not null default '{}',
  note             text check (char_length(note) <= 1000),
  created_at       timestamptz not null default now()
);

create index if not exists buddy_check_ins_match_idx
  on public.buddy_check_ins (match_id, occurred_at desc);

alter table public.buddy_check_ins enable row level security;

-- A participant of the parent match (requester or buddy) may read; only the
-- author may insert their own check-in for a match they participate in.
create policy buddy_check_ins_select_participant
  on public.buddy_check_ins for select
  using (
    exists (
      select 1 from public.buddy_matches m
      where m.id = buddy_check_ins.match_id
        and (auth.uid() = m.requester_id or auth.uid() = m.buddy_id)
    )
  );

create policy buddy_check_ins_insert_author
  on public.buddy_check_ins for insert
  with check (
    auth.uid() = created_by
    and exists (
      select 1 from public.buddy_matches m
      where m.id = buddy_check_ins.match_id
        and (auth.uid() = m.requester_id or auth.uid() = m.buddy_id)
    )
  );


-- ----------------------------------------------------------------------------
-- 3. chapters.capacity — give buddy circles a real, per-circle capacity
-- ----------------------------------------------------------------------------
-- The client currently treats every circle as capacity 8 (CIRCLE_CAPACITY).
-- A real column lets each circle define its own size and makes "Full" honest.
alter table public.chapters
  add column if not exists capacity integer check (capacity is null or capacity > 0);

-- Optional: keep member_count accurate via trigger on chapter_memberships
-- (left as a draft note — wire up if member_count is not already maintained).
-- ============================================================================
