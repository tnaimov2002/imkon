-- =====================================================================
-- db-requests-oila.sql  (DRAFT — DO NOT EXECUTE from this agent)
-- Feature: oila (Family Hub) — route /dashboard/oila
--
-- The oila feature ships fully functional against tables that ALREADY EXIST in
-- the live DB (family_members, family_events, family_messages,
-- account_delegations) and the existing `campaign-documents` storage bucket.
-- NOTHING below is required for the current remediation to work.
--
-- These are OPTIONAL, ADDITIVE enhancements for a future iteration. Review with
-- the DB owner before applying. All statements are idempotent / additive.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) OPTIONAL: family_resources metadata table
--    Lets the Resources screen store a human title + description distinct
--    from the storage filename, and a stable category, mapped 1:1 to a
--    storage object path. Today metadata lives only in the object path.
-- ---------------------------------------------------------------------
create table if not exists public.family_resources (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  title        text not null,
  description  text,
  category     text not null default 'document'
                 check (category in ('document','benefit','guide','contact','other')),
  size_bytes   bigint,
  created_at   timestamptz not null default now(),
  unique (user_id, storage_path)
);

alter table public.family_resources enable row level security;

-- Owner-only access (user_id = auth.uid()) — mirrors the other family_* tables.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'family_resources'
      and policyname = 'family_resources_owner_all'
  ) then
    create policy family_resources_owner_all
      on public.family_resources
      for all
      using (user_id = auth.uid())
      with check (user_id = auth.uid());
  end if;
end$$;

create index if not exists family_resources_user_idx
  on public.family_resources (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- 2) OPTIONAL: dedicated private storage bucket `family-documents`
--    The client (oilaApi.ts) is written to keep working against
--    `campaign-documents` and can feature-detect this bucket later.
--    Run via the Supabase dashboard / storage admin, NOT plain SQL, e.g.:
--
--      insert into storage.buckets (id, name, public)
--      values ('family-documents', 'family-documents', false)
--      on conflict (id) do nothing;
--
--    RLS on storage.objects (first path segment = auth.uid()):
--      create policy "family_docs_owner_rw"
--        on storage.objects for all
--        using ( bucket_id = 'family-documents'
--                and (storage.foldername(name))[1] = auth.uid()::text )
--        with check ( bucket_id = 'family-documents'
--                and (storage.foldername(name))[1] = auth.uid()::text );
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- NOTE on family_messages.author_name
--   The Family Notes board (single-account) inserts content only and leaves
--   author_name null (honest: it is the account holder's own private board).
--   No schema change required. If a future multi-participant board is built,
--   author_name + a participants model would be added then.
-- ---------------------------------------------------------------------
