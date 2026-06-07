# Shared requests — bolalar

Route: `/dashboard/bolalar` · Namespace: `bolalar`

Cross-cutting needs discovered while remediating the Bolalar feature. The feature
works against the live DB as-is; these are security / data-quality follow-ups on
**shared tables the bolalar feature does not own** (other agents / DB owners).
None of these are executed by this batch (HARD RULE 6 + 7).

## 1. RLS is DISABLED on shared catalog/membership tables (SECURITY — verify intent)

Confirmed via `pg_class.relrowsecurity` on 2026-06-07:

| Table | RLS enabled | Used by bolalar for |
|---|---|---|
| `public.hlth_facilities` | **false** | read-only catalog (TherapyFinder) |
| `public.institutions` | true (public SELECT) | read-only catalog (InclusiveEducation) |
| `public.mh_support_groups` | **false** | read-only catalog (ParentCommunity groups) |
| `public.par_resources` | **false** | read-only catalog (Hub stats) |
| `public.mh_group_memberships` | **false** | **INSERT** join-request rows |

- For the three **read-only catalogs** (`hlth_facilities`, `mh_support_groups`,
  `par_resources`) RLS-disabled = world-readable. That is acceptable for public
  reference data and matches how the feature uses them (read-only). Recommend the
  DB owner still **enable RLS with a `SELECT USING (true)`** (or `is_active`/
  `published` filter) policy so the posture is explicit rather than implicit, and
  so no accidental write path is exposed.

- **`public.mh_group_memberships` is the real concern.** RLS is disabled, so the
  table is **insertable/updatable/deletable by any client**. The bolalar
  "join group" flow inserts `{ group_id, user_id, status: 'requested' }` and
  **always sets `user_id` to the authenticated caller's own `auth.uid()`** (never a
  client-supplied id) — see `requestJoinGroup` in `bolalarApi.ts`. But nothing at
  the DB level stops a malicious client from inserting rows for *other* users or
  flipping `status` to `approved`. Requested policies (owner = `mh` / mental-health
  agent):
  ```sql
  ALTER TABLE public.mh_group_memberships ENABLE ROW LEVEL SECURITY;
  CREATE POLICY mh_group_memberships_insert_own ON public.mh_group_memberships
    FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
  CREATE POLICY mh_group_memberships_select_own ON public.mh_group_memberships
    FOR SELECT TO authenticated USING (user_id = auth.uid());
  -- status transitions to 'approved'/'active' should be facilitator/service-role only:
  -- no UPDATE policy for `authenticated` (approval handled server-side).
  ```
  The bolalar UI is already honest about this: a freshly inserted membership shows
  **"request sent / pending"** (`status='requested'`) and only shows "Member" when
  the DB row is `approved`/`active`. It never fabricates approval.

## 2. No per-user "like" table for the forum (HONEST ABSENCE — by design)

`public.forum_posts` / `forum_replies` have a `likes_count` integer but there is
**no `forum_post_likes` (post_id, user_id)` table**. The bolalar forum therefore
renders `likes_count` as a **read-only number** with no toggle (an honest, static
affordance), per the mission ("no like column: use forum reply counts + honest
absent-likes"). If a like feature is desired later, the shared owner should add:
```sql
CREATE TABLE public.forum_post_likes (
  post_id uuid REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
-- + RLS (insert/delete own) + a trigger to maintain forum_posts.likes_count.
```
Until then bolalar will not show a like button.

## 3. `forum_posts.replies_count` is not auto-maintained (DATA QUALITY)

The forum reply composer inserts real `forum_replies` rows, but `forum_posts.replies_count`
is not incremented by a trigger. The bolalar UI works around this by counting the
**actual** replies it fetched (the displayed reply count reflects reality once a
post is expanded). A shared trigger on `forum_replies` (AFTER INSERT/DELETE →
`UPDATE forum_posts SET replies_count = ...`) would keep the collapsed-card count
exact across sessions. Non-blocking.

## 4. Forum is single shared table across features — category convention

Bolalar scopes its forum to `forum_posts.category = 'bolalar'` for both reads and
writes (constant `FORUM_CATEGORY` in `bolalarApi.ts`). If a global forum taxonomy
is introduced, align this constant with the canonical category key.
