-- Emergency Response — Tier 0/1/2 CORE schema (ADDITIVE, reversible).
-- Extends the existing public.emergency_contacts (never replaced) and adds
-- companion tables for events, notifications, acknowledgments, the (gated)
-- Tier-2 responder rota, and per-region tier gating. RLS enabled with correct
-- policies in THIS migration. Nothing is dropped.
--
-- Reverse:
--   drop table if exists public.emergency_responder_rota, public.emergency_region_config,
--     public.emergency_acknowledgments, public.emergency_notifications, public.emergency_events cascade;
--   drop function if exists public.owns_emergency_event(uuid), public.is_emergency_event_recipient(uuid);
--   alter table public.emergency_contacts drop column if exists contact_user_id, ... (added columns);

-- 1. Extend public.emergency_contacts (additive columns only) -----------------
alter table public.emergency_contacts
  add column if not exists contact_user_id uuid references auth.users(id) on delete set null,
  add column if not exists priority integer not null default 100,
  add column if not exists source_network text not null default 'manual',
  add column if not exists notify_channels text[] not null default array['sms','in_app']::text[],
  add column if not exists is_active boolean not null default true,
  add column if not exists consent_to_notify boolean not null default false,
  add column if not exists consent_recorded_at timestamptz;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'emergency_contacts_source_network_chk') then
    alter table public.emergency_contacts
      add constraint emergency_contacts_source_network_chk
      check (source_network in ('manual','buddy','family','chapter'));
  end if;
end $$;

create index if not exists idx_emergency_contacts_user_active
  on public.emergency_contacts(user_id, is_active, priority);
create index if not exists idx_emergency_contacts_contact_user
  on public.emergency_contacts(contact_user_id);

-- 2. emergency_events ---------------------------------------------------------
create table if not exists public.emergency_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  -- soft link to social_support.assistance_requests (no cross-schema FK to
  -- avoid coupling; integrity is enforced by the submit_emergency RPC).
  assistance_request_id uuid,
  event_type text not null default 'other' check (event_type in ('medical','psychological','safety','other')),
  severity text not null default 'high' check (severity in ('low','medium','high','critical')),
  status text not null default 'submitted' check (status in
    ('draft','submitted','notifying','delivered','acknowledged','responding','resolved','cancelled','expired_unanswered')),
  consented_location boolean not null default false,
  location_lat double precision,
  location_lng double precision,
  prompt_call_103 boolean not null default true,
  primary_emergency_number text not null default '103',
  escalation_level integer not null default 0,
  notify_deadline_at timestamptz,
  expire_at timestamptz,
  last_escalated_at timestamptz,
  resolved_at timestamptz,
  resolution text,
  resolved_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_emergency_events_user_status on public.emergency_events(user_id, status);
create index if not exists idx_emergency_events_assistance_request on public.emergency_events(assistance_request_id);
create index if not exists idx_emergency_events_open_deadline on public.emergency_events(notify_deadline_at)
  where status in ('submitted','notifying','delivered');

-- 3. emergency_notifications --------------------------------------------------
create table if not exists public.emergency_notifications (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.emergency_events(id) on delete cascade,
  contact_id uuid references public.emergency_contacts(id) on delete set null,
  recipient_user_id uuid references auth.users(id) on delete set null,
  recipient_name text,
  recipient_phone text,
  channel text not null check (channel in ('sms','in_app','push')),
  status text not null default 'queued' check (status in ('queued','sent','delivered','failed','pending_config')),
  provider_ref text,
  error text,
  queued_at timestamptz not null default now(),
  sent_at timestamptz,
  delivered_at timestamptz
);
create index if not exists idx_emergency_notifications_event on public.emergency_notifications(event_id);
create index if not exists idx_emergency_notifications_recipient on public.emergency_notifications(recipient_user_id);
create index if not exists idx_emergency_notifications_status on public.emergency_notifications(status)
  where status in ('queued','pending_config');

-- 4. emergency_acknowledgments ------------------------------------------------
create table if not exists public.emergency_acknowledgments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.emergency_events(id) on delete cascade,
  responder_user_id uuid references auth.users(id) on delete set null,
  responder_label text,
  action text not null check (action in ('seen','responding','resolved')),
  created_at timestamptz not null default now()
);
create index if not exists idx_emergency_acks_event on public.emergency_acknowledgments(event_id);
create index if not exists idx_emergency_acks_responder on public.emergency_acknowledgments(responder_user_id);

-- 5. Tier-2 (gated): responder rota + per-region tier config ------------------
create table if not exists public.emergency_responder_rota (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid,
  responder_user_id uuid not null references auth.users(id) on delete cascade,
  region text,
  available_from timestamptz,
  available_to timestamptz,
  is_trained boolean not null default false,
  consented boolean not null default false,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_emergency_rota_region_active on public.emergency_responder_rota(region, is_active);
create index if not exists idx_emergency_rota_responder on public.emergency_responder_rota(responder_user_id);

create table if not exists public.emergency_region_config (
  region text primary key,
  tier2_enabled boolean not null default false,
  notify_timeout_seconds integer not null default 120,
  total_window_seconds integer not null default 900,
  updated_at timestamptz not null default now()
);
insert into public.emergency_region_config(region, tier2_enabled)
  values ('_default', false) on conflict (region) do nothing;

-- 6. RLS helper functions (SECURITY DEFINER, bypass RLS to avoid recursion) ---
create or replace function public.owns_emergency_event(p_event_id uuid)
returns boolean language sql security definer set search_path = public, pg_temp stable as $fn$
  select exists(select 1 from public.emergency_events e
                where e.id = p_event_id and e.user_id = (select auth.uid()));
$fn$;
create or replace function public.is_emergency_event_recipient(p_event_id uuid)
returns boolean language sql security definer set search_path = public, pg_temp stable as $fn$
  select exists(select 1 from public.emergency_notifications n
                where n.event_id = p_event_id and n.recipient_user_id = (select auth.uid()));
$fn$;
revoke all on function public.owns_emergency_event(uuid) from public;
revoke all on function public.is_emergency_event_recipient(uuid) from public;
grant execute on function public.owns_emergency_event(uuid) to authenticated;
grant execute on function public.is_emergency_event_recipient(uuid) to authenticated;

-- 7. RLS ----------------------------------------------------------------------
alter table public.emergency_events enable row level security;
alter table public.emergency_notifications enable row level security;
alter table public.emergency_acknowledgments enable row level security;
alter table public.emergency_responder_rota enable row level security;
alter table public.emergency_region_config enable row level security;

drop policy if exists "owner manages own emergency events" on public.emergency_events;
create policy "owner manages own emergency events" on public.emergency_events
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "recipients read assigned emergency events" on public.emergency_events;
create policy "recipients read assigned emergency events" on public.emergency_events
  for select using (public.is_emergency_event_recipient(id));

drop policy if exists "event owner manages notifications" on public.emergency_notifications;
create policy "event owner manages notifications" on public.emergency_notifications
  for all using (public.owns_emergency_event(event_id)) with check (public.owns_emergency_event(event_id));
drop policy if exists "recipient reads own notifications" on public.emergency_notifications;
create policy "recipient reads own notifications" on public.emergency_notifications
  for select using ((select auth.uid()) = recipient_user_id);

drop policy if exists "event owner reads acks" on public.emergency_acknowledgments;
create policy "event owner reads acks" on public.emergency_acknowledgments
  for select using (public.owns_emergency_event(event_id));
drop policy if exists "responder manages own acks" on public.emergency_acknowledgments;
create policy "responder manages own acks" on public.emergency_acknowledgments
  for all using ((select auth.uid()) = responder_user_id) with check ((select auth.uid()) = responder_user_id);

drop policy if exists "responder manages own rota" on public.emergency_responder_rota;
create policy "responder manages own rota" on public.emergency_responder_rota
  for all using ((select auth.uid()) = responder_user_id) with check ((select auth.uid()) = responder_user_id);

drop policy if exists "authenticated read region config" on public.emergency_region_config;
create policy "authenticated read region config" on public.emergency_region_config
  for select using (true);

-- 8. Grants (RLS still gates row visibility) ----------------------------------
grant select, insert, update on public.emergency_events to authenticated;
grant select, insert, update on public.emergency_notifications to authenticated;
grant select, insert on public.emergency_acknowledgments to authenticated;
grant select, insert, update on public.emergency_responder_rota to authenticated;
grant select on public.emergency_region_config to authenticated;
grant select, insert, update, delete on public.emergency_contacts to authenticated;
