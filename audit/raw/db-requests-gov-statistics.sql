-- ============================================================================
-- db-requests-gov-statistics.sql  —  SEED / DDL DRAFTS (DO NOT EXECUTE BLINDLY)
-- ----------------------------------------------------------------------------
-- Feature: gov-statistics (route /dashboard/gov-statistics)
-- Author: gov-statistics feature agent (drafts only — not applied)
-- Verified against live project dlvcdapagepotuzwhzzr on 2026-06-07.
--
-- These are ADDITIVE drafts handed to the DB/platform owner. The feature ships
-- honestly WITHOUT any of them (each currently-pending panel stays in an honest
-- "integration pending" state; the consent selector stays device-local with an
-- explicit scope note). Review, scope RLS, replace placeholder figures with
-- AUTHORITATIVE data, then apply via a proper migration. NOTHING here was run.
--
-- Companion narrative: audit/raw/shared-requests-gov-statistics.md
-- ============================================================================


-- ----------------------------------------------------------------------------
-- (1) Statistical-participation consent  (see shared-request #1)
--     Owner: identity / profile team. identity.* is NOT reachable by the public
--     supabase-js client, so a public SECURITY DEFINER RPC is required for the
--     SPA to write the caller's own value.
-- ----------------------------------------------------------------------------

-- 1a. Columns (additive, nullable, checked)
alter table identity.disability_profiles
  add column if not exists statistical_consent_level text
    check (statistical_consent_level in
      ('none','basic_demographics','full_anonymized','identified_research'));

alter table identity.disability_profiles
  add column if not exists statistical_consent_at timestamptz;

-- 1b. Public, self-scoped upsert RPC (the only write path the SPA needs).
--     auth.uid()-scoped: a caller can only set THEIR OWN consent level.
create or replace function public.set_statistical_consent(p_level text)
returns void
language plpgsql
security definer
set search_path = identity, public
as $$
begin
  if p_level not in ('none','basic_demographics','full_anonymized','identified_research') then
    raise exception 'invalid statistical_consent_level: %', p_level;
  end if;

  update identity.disability_profiles
     set statistical_consent_level = p_level,
         statistical_consent_at    = now()
   where user_id = auth.uid();

  if not found then
    raise exception 'no disability profile for current user';
  end if;
end;
$$;

revoke all on function public.set_statistical_consent(text) from public;
grant execute on function public.set_statistical_consent(text) to authenticated;
-- NOTE: feature owner then switches consent.ts/useStatsConsent from localStorage
-- to this RPC and loads the stored level on mount.


-- ----------------------------------------------------------------------------
-- (2) Disability-category breakdown  (see shared-request #2)
--     PREFERRED: pre-aggregate into the table the page already reads, so the
--     panel lights up with no new client surface. Anonymity: only count users
--     who opted into >= basic_demographics, and suppress groups below k (=5).
--     The values below are PLACEHOLDERS shaped from a hypothetical aggregation
--     and MUST be replaced by a real, guarded aggregation query before apply.
-- ----------------------------------------------------------------------------

-- Example guarded aggregation the owner should run to PRODUCE the real rows
-- (illustrative — adjust k and consent gate to policy):
--
--   insert into public.platform_statistics
--     (metric_name, metric_value, dimension, region, period, recorded_at)
--   select 'users_by_disability_category',
--          count(*)::bigint,
--          'disability',
--          null,
--          to_char(now(),'YYYY-MM'),
--          now()
--     from identity.disability_profiles dp,
--          unnest(dp.disability_categories) as cat
--    where dp.statistical_consent_level in
--          ('basic_demographics','full_anonymized','identified_research')
--    group by cat
--   having count(*) >= 5;   -- minimum-cell-size guard
--
-- The page would then add 'users_by_disability_category' to its grouped reader.


-- ----------------------------------------------------------------------------
-- (3) Periodic reports  (see shared-request #3)
--     Draft table for official analytical reports. Public read of published
--     rows only; file delivered via Storage signed URL (owner wires bucket).
-- ----------------------------------------------------------------------------

create table if not exists public.gov_statistics_reports (
  id          uuid primary key default gen_random_uuid(),
  title       jsonb not null,              -- {"uz":"...","ru":"...","en":"..."}
  period      text  not null,              -- e.g. '2026-Q1' or '2026-04'
  status      text  not null default 'draft'
                 check (status in ('draft','published')),
  file_path   text,                        -- Storage path, null until generated
  published_at timestamptz,
  created_at  timestamptz not null default now()
);

alter table public.gov_statistics_reports enable row level security;

-- public read of PUBLISHED rows only (matches the rest of the surface's
-- "public read" model; no anonymous insert/update).
create policy "Published reports viewable by all"
  on public.gov_statistics_reports
  for select
  using (status = 'published');

-- Seed draft (status='draft' so it is NOT publicly visible until a real report
-- exists). Titles are placeholders to be replaced with authoritative reports.
insert into public.gov_statistics_reports (title, period, status)
values
  ('{"uz":"2026-yil 1-chorak tahliliy hisoboti","ru":"Аналитический отчёт за 1 квартал 2026","en":"Q1 2026 analytical report"}'::jsonb,
   '2026-Q1', 'draft')
on conflict do nothing;


-- ----------------------------------------------------------------------------
-- (4) Policy-impact target/outcome series  (see shared-request #4)
--     Extend the existing platform_statistics with a paired metric convention
--     so the existing reader can render real progress with no schema change.
--     The numbers below are PLACEHOLDERS — replace with authoritative figures.
-- ----------------------------------------------------------------------------

-- insert into public.platform_statistics
--   (metric_name, metric_value, dimension, region, period, recorded_at)
-- values
--   ('employment_program_target',  500, 'policy', null, '2026-04', now()),
--   ('employment_program_outcome', 287, 'policy', null, '2026-04', now())
-- on conflict do nothing;
-- (left commented: do not seed unverified policy figures even as drafts.)


-- ============================================================================
-- END — review, scope RLS, replace placeholders with authoritative data,
-- then apply via a reviewed migration. This file was NOT executed.
-- ============================================================================
