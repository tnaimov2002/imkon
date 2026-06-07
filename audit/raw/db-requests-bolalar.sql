-- ============================================================================
-- db-requests-bolalar.sql  (DRAFT — DO NOT EXECUTE from this batch)
-- Route: /dashboard/bolalar · Namespace: bolalar
--
-- These are ADDITIVE follow-ups on SHARED tables the bolalar feature does NOT
-- own. They are not required for the feature to function against the current
-- live DB (the UI feature-detects and behaves honestly), but they harden the
-- security posture. Owners: mh / mental-health agent (mh_*), forum owner, and
-- the hlth/education/par catalog owners. See shared-requests-bolalar.md.
--
-- Verified live state (2026-06-07):
--   hlth_facilities      RLS disabled (world-readable)
--   institutions         RLS enabled  (public SELECT)  ← OK as-is
--   mh_support_groups    RLS disabled (world-readable)
--   par_resources        RLS disabled (world-readable)
--   mh_group_memberships RLS disabled (world-writable) ← MAIN CONCERN
--   forum_posts/replies  RLS enabled  (public read, authed write own)  ← OK
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. Lock down mh_group_memberships (highest priority).
--    The bolalar "join group" flow inserts status='requested' with the caller's
--    own auth.uid(). Without RLS, any client can write rows for other users or
--    self-approve. Add owner-scoped insert/select; keep approval server-side.
-- ----------------------------------------------------------------------------
ALTER TABLE public.mh_group_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY mh_group_memberships_insert_own
  ON public.mh_group_memberships
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY mh_group_memberships_select_own
  ON public.mh_group_memberships
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- A member may withdraw their own pending/active request.
CREATE POLICY mh_group_memberships_delete_own
  ON public.mh_group_memberships
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- NOTE: deliberately NO update policy for `authenticated`. Status transitions to
-- 'approved'/'active' must be performed by a facilitator/service-role process so
-- users cannot self-approve. The bolalar UI honors this (shows "requested" until
-- a row reads approved/active).


-- ----------------------------------------------------------------------------
-- 2. Make the read-only catalogs' RLS posture explicit (recommended).
--    Currently RLS is OFF so they are implicitly world-readable. Turning RLS on
--    with an explicit public-read policy documents intent and closes any
--    accidental write path. Adjust the predicates to match each table's
--    "active/published" flag if desired.
-- ----------------------------------------------------------------------------
ALTER TABLE public.hlth_facilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY hlth_facilities_public_read
  ON public.hlth_facilities
  FOR SELECT USING (true);

ALTER TABLE public.mh_support_groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY mh_support_groups_public_read
  ON public.mh_support_groups
  FOR SELECT USING (is_active IS NOT DISTINCT FROM true);

ALTER TABLE public.par_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY par_resources_public_read
  ON public.par_resources
  FOR SELECT USING (published IS NOT DISTINCT FROM true);


-- ----------------------------------------------------------------------------
-- 3. OPTIONAL: per-user forum likes (only if a real like feature is wanted).
--    Until this exists, bolalar shows likes_count as a read-only number with no
--    toggle (honest absent-likes). Adds an own-scoped like table + count trigger.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.forum_post_likes (
  post_id    uuid NOT NULL REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

ALTER TABLE public.forum_post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY forum_post_likes_select_all
  ON public.forum_post_likes FOR SELECT USING (true);

CREATE POLICY forum_post_likes_insert_own
  ON public.forum_post_likes FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY forum_post_likes_delete_own
  ON public.forum_post_likes FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.forum_post_likes_sync_count()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.forum_posts p
     SET likes_count = (SELECT count(*) FROM public.forum_post_likes l WHERE l.post_id = p.id)
   WHERE p.id = COALESCE(NEW.post_id, OLD.post_id);
  RETURN NULL;
END;
$$;

CREATE TRIGGER forum_post_likes_count_aiud
  AFTER INSERT OR DELETE ON public.forum_post_likes
  FOR EACH ROW EXECUTE FUNCTION public.forum_post_likes_sync_count();


-- ----------------------------------------------------------------------------
-- 4. OPTIONAL: keep forum_posts.replies_count exact via a trigger.
--    Bolalar already counts actual fetched replies, so the collapsed-card count
--    is the only thing this fixes across sessions. Non-blocking.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.forum_replies_sync_count()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.forum_posts p
     SET replies_count = (SELECT count(*) FROM public.forum_replies r WHERE r.post_id = p.id)
   WHERE p.id = COALESCE(NEW.post_id, OLD.post_id);
  RETURN NULL;
END;
$$;

CREATE TRIGGER forum_replies_count_aiud
  AFTER INSERT OR DELETE ON public.forum_replies
  FOR EACH ROW EXECUTE FUNCTION public.forum_replies_sync_count();
