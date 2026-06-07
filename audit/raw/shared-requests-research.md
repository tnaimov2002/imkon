# Shared Requests — `research` feature

These changes live OUTSIDE the `research` feature folder / `research` i18n namespace and must
be applied by the owning team via migration. The feature code TOLERATES their absence: it
derives "publications" only from real `research_projects` rows that already carry a
`publication_url`/`findings_summary`, and shows honest empty states for participation
opportunities. No fabricated data, participant counts, or enrolment confirmations are shown.

Live schema (verified): `public.research_projects` (public-read, 3 seeded rows). Columns used:
`id, title, description, lead_researcher, institution, status, ethics_approved,
participation_criteria, findings_summary, publication_url, start_date, end_date, created_at`.
`public.notifications` INSERT is gated by `with_check user_id = auth.uid()`.

---

## 1. Participant applications table (RECOMMENDED)

The "Take part" action currently persists a personal `notifications` row
(`type: research_application`, with `action_url=/research?project=<id>`) and the UI honestly
says "a researcher will contact you" — there is no automatic enrolment. To track applications
as first-class records (so staff have a real queue and applicants can see status), add:

```sql
create table if not exists public.research_applications (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.research_projects(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  status      text not null default 'pending'
              check (status in ('pending','contacted','accepted','declined','withdrawn')),
  note        text,
  created_at  timestamptz not null default now(),
  unique (project_id, user_id)
);
alter table public.research_applications enable row level security;

create policy research_applications_select_own on public.research_applications
  for select using (user_id = auth.uid());
create policy research_applications_insert_own on public.research_applications
  for insert with check (user_id = auth.uid());
create policy research_applications_withdraw_own on public.research_applications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
```

When this exists, `researchApi.ts` can be extended (additively) to insert into this table in
addition to (or instead of) the notification, and the page can show real application status.

## 2. Publications table (OPTIONAL)

There is no dedicated `research_publications` table; the Publications section currently lists
only `research_projects` rows that already have a `publication_url` or `findings_summary`, and
shows an honest empty state otherwise. A normalized publications table
(`id, project_id, title, authors, url, summary, published_at`) with public-read RLS would let
one project carry multiple publications. No code change needed to keep the current honest
behavior; the section would be repointed if/when this table lands.

## 3. Participation opportunities (OPTIONAL)

The "Participation opportunities" section has no backing table and shows an honest empty
state, directing users to the recruiting projects above. If standalone open calls are desired,
add a `research_opportunities(id, project_id?, title, criteria, deadline, is_open)` table with
public-read RLS. Until then the empty state is intentional and truthful.
