-- ============================================================================
-- db-requests-events.sql  (DRAFT — DO NOT EXECUTE without DB-owner review)
-- Feature: events  |  Route: /dashboard/events  |  Date: 2026-06-07
-- Live project: imkon (dlvcdapagepotuzwhzzr)
--
-- These are DRAFT, ADDITIVE statements supporting the events feature. The
-- feature agent did NOT run any of them. They are provided for the DB owner to
-- review and apply. See shared-requests-events.md for rationale.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- (A) Moderated event submission path  [recommended — enables real Create]
--
-- public.events currently has SELECT-only public RLS and NO user INSERT policy
-- (verified via pg_policies). EventCreate is therefore an honest
-- "submit for review" wizard that records a notification. To make submissions
-- durable and reviewable, add an event_submissions table users can insert into.
-- ----------------------------------------------------------------------------

-- create table if not exists public.event_submissions (
--   id uuid primary key default gen_random_uuid(),
--   submitter_id uuid not null references auth.users(id) on delete cascade,
--   title text not null,
--   description text,
--   category text,
--   format text,                  -- 'online' | 'in_person' | 'hybrid'
--   city text,
--   location text,
--   meeting_url text,
--   start_time timestamptz not null,
--   end_time timestamptz,
--   max_attendees integer,
--   is_accessible boolean default true,
--   accessibility_features text[] default '{}',
--   status text not null default 'pending',   -- pending | approved | rejected
--   review_note text,
--   created_at timestamptz default now()
-- );
--
-- alter table public.event_submissions enable row level security;
--
-- create policy "Users insert own submissions"
--   on public.event_submissions for insert to authenticated
--   with check (auth.uid() = submitter_id);
--
-- create policy "Users read own submissions"
--   on public.event_submissions for select to authenticated
--   using (auth.uid() = submitter_id);
--
-- -- (staff/service role handles approval -> copy into public.events)


-- ----------------------------------------------------------------------------
-- (B) Optional generated ticket reference column on event_registrations
--
-- No ticket column exists; the client derives EVT-<first 8 hex of id>. If a
-- stored, human-friendly reference is ever needed, add a generated column that
-- matches the client's derivation exactly (so existing rows stay consistent).
-- ----------------------------------------------------------------------------

-- alter table public.event_registrations
--   add column if not exists ticket_ref text
--   generated always as ('EVT-' || upper(substr(replace(id::text,'-',''),1,8))) stored;


-- ----------------------------------------------------------------------------
-- (C) Sample-data freshness  [content only — optional]
--
-- All 4 live events have start_time in the past (Apr 30 – May 14 2026) while
-- status='upcoming'. The UI honestly filters by start_time, so the upcoming
-- list is empty. To demo the upcoming flow, shift the sample dates forward.
-- Adjust target dates as appropriate before running.
-- ----------------------------------------------------------------------------

-- update public.events
--   set start_time = now() + interval '14 days' + (random() * interval '30 days'),
--       end_time   = start_time + interval '3 hours'
-- where start_time < now();
-- ============================================================================
