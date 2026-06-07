# Shared requests — events feature

Owner of this note: events feature agent. Items below touch shared/cross-cutting
resources (DB policies, shared tables) outside this feature's folder ownership.
Nothing here was executed — these are requests for the DB/platform owner.

Date: 2026-06-07
Live project: imkon (dlvcdapagepotuzwhzzr)

---

## 1. Organizer INSERT path for public.events (P1 — enables real event creation)

**Current state (verified via `pg_policies` on the live DB):**
`public.events` has exactly one policy:

- `Events viewable by all` — `SELECT`, roles `{public}`, `qual = true`.

There is **no INSERT/UPDATE/DELETE policy** for end users. Therefore the events
feature cannot let a regular user publish an event. Per the ADDITIVE-ONLY / no
fabricated-success rules, `EventCreate.tsx` was implemented as an honest
**"submit for review"** wizard: it validates with zod and records a real
`public.notifications` row for the submitter (which has `notifications_insert_own`),
then tells the user the event will be published after moderation. It never
pretends the event was published.

**Request:** decide and provision the real organizer path. Two common options:

### Option A — moderated submission table (recommended)
Add an `event_submissions` table that users can INSERT into (own rows), reviewed
by staff who then copy approved rows into `public.events`.

```sql
-- DRAFT — do not run without review. See db-requests-events.sql for the full draft.
create table if not exists public.event_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text,
  format text,                 -- 'online' | 'in_person' | 'hybrid'
  city text,
  location text,
  meeting_url text,
  start_time timestamptz not null,
  end_time timestamptz,
  max_attendees integer,
  is_accessible boolean default true,
  accessibility_features text[] default '{}',
  status text not null default 'pending',  -- pending | approved | rejected
  created_at timestamptz default now()
);
alter table public.event_submissions enable row level security;
create policy "Users insert own submissions" on public.event_submissions
  for insert to authenticated with check (auth.uid() = submitter_id);
create policy "Users read own submissions" on public.event_submissions
  for select to authenticated using (auth.uid() = submitter_id);
```

If Option A is chosen, the events feature will switch
`submitEventForReview()` from a notification-only record to a real
`event_submissions` INSERT (additive change, behind the same UI).

### Option B — direct organizer insert on public.events
Grant INSERT on `public.events` to a privileged "organizer" role only (e.g. a
profile flag), with `with_check` constraining `organizer_id = auth.uid()` and
`status = 'pending'`. This is heavier (requires a role concept) and still needs
a moderation status, so Option A is preferred.

---

## 2. Ticket reference column (P3 — optional)

`public.event_registrations` has no ticket/reference column. The UI derives a
stable, unique reference from the registration id (`EVT-<first 8 hex chars>`),
which is deterministic and real. If a human-friendly sequential ticket code is
ever required (e.g. for printed badges), add a generated column or trigger:

```sql
-- DRAFT — optional. A short, collision-resistant reference column.
alter table public.event_registrations
  add column if not exists ticket_ref text
  generated always as ('EVT-' || upper(substr(replace(id::text,'-',''),1,8))) stored;
```

Until then, the derived reference in the client is the source of truth and needs
no DB change.

---

## 3. Data freshness (P3 — content, not code)

All 4 live `public.events` rows are flagged `status='upcoming'` but their
`start_time` values (Apr 30 – May 14 2026) are in the **past** relative to today
(2026-06-07). The UI correctly filters by real `start_time`, so the Landing
"upcoming" list is honestly empty and these events appear under "Past". To
demonstrate the upcoming flow, refresh the sample event dates (see
`db-requests-events.sql`). This is a content/seed concern, not a code defect.
