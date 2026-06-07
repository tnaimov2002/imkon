-- =====================================================================
-- db-requests-social.sql  (DRAFT — DO NOT EXECUTE from the web app)
--
-- Additive DB objects the `social` feature needs to be fully real.
-- Authored by the social feature agent. Review + apply via migration.
--
-- Context (verified live, project dlvcdapagepotuzwhzzr):
--   * social_support.{donations,volunteers} grant INSERT to `authenticated`
--     and have ALL-command RLS policies (donations_own / volunteers_own)
--     whose USING clause doubles as WITH CHECK for INSERT, so client inserts
--     succeed when donor_id / user_id == the caller's identity.users.id.
--     The app resolves that id via get_my_user_id() — already wired.
--   * social_support.volunteer_matches grants INSERT to `authenticated` BUT
--     its only RLS policy (matches_own_request) is SELECT-only. With RLS
--     enabled and NO INSERT policy, every client INSERT is DENIED. So the
--     volunteer-match persistence cannot work from the client until one of
--     the objects below exists. The app calls create_volunteer_match() and,
--     if it is missing, surfaces an honest "could not save your match" error
--     instead of a fabricated confirmation.
--   * social_support.donations has NO trigger to bump
--     fundraising_campaigns.raised_amount_uzs. The soc_campaigns view recounts
--     donor_count live but reads raised_amount_uzs as a stored column, so a new
--     donation updates the donor count on refresh but not the raised total
--     until the trigger below exists.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) RPC: create_volunteer_match (REQUIRED for the volunteer flow)
--    SECURITY DEFINER so it can insert into volunteer_matches while still
--    verifying the request belongs to the caller. Mirrors the pattern of
--    the existing submit_social_request RPC.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_volunteer_match(
  p_request_id    uuid,
  p_volunteer_id  uuid,
  p_match_score   numeric,
  p_match_reasoning text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions', 'pg_temp'
AS $$
DECLARE
  v_user_id  uuid;
  v_match_id uuid;
BEGIN
  -- Resolve caller's internal id.
  SELECT id INTO v_user_id FROM identity.users WHERE auth_user_id = auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  -- The request must belong to the caller.
  IF NOT EXISTS (
    SELECT 1 FROM social_support.assistance_requests
    WHERE id = p_request_id AND requester_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Request does not belong to caller';
  END IF;

  -- The target volunteer must exist and be selectable.
  IF NOT EXISTS (
    SELECT 1 FROM social_support.volunteers WHERE id = p_volunteer_id
  ) THEN
    RAISE EXCEPTION 'Volunteer not found';
  END IF;

  INSERT INTO social_support.volunteer_matches (
    request_id, volunteer_id, match_score, match_reasoning, status, proposed_at
  ) VALUES (
    p_request_id, p_volunteer_id, p_match_score, p_match_reasoning, 'proposed', now()
  )
  ON CONFLICT (request_id, volunteer_id) DO UPDATE
    SET match_score = EXCLUDED.match_score,
        match_reasoning = EXCLUDED.match_reasoning,
        proposed_at = now()
  RETURNING id INTO v_match_id;

  -- Reflect the selection on the request.
  UPDATE social_support.assistance_requests
     SET matched_volunteer_id = p_volunteer_id,
         status = CASE WHEN status = 'open' THEN 'matched' ELSE status END
   WHERE id = p_request_id;

  RETURN v_match_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_volunteer_match(uuid, uuid, numeric, text) TO authenticated;

-- NOTE: the ON CONFLICT above assumes a UNIQUE (request_id, volunteer_id)
-- constraint on social_support.volunteer_matches. If it does not exist, add:
-- ALTER TABLE social_support.volunteer_matches
--   ADD CONSTRAINT volunteer_matches_request_volunteer_key UNIQUE (request_id, volunteer_id);
-- (or drop the ON CONFLICT clause).


-- ---------------------------------------------------------------------
-- 1b) ALTERNATIVE to the RPC: a direct INSERT RLS policy on
--     volunteer_matches (use this only if you prefer client inserts over the
--     SECURITY DEFINER RPC). If you add this, the app's create_volunteer_match
--     RPC call should be swapped for a schema-qualified .insert().
-- ---------------------------------------------------------------------
-- CREATE POLICY matches_insert_own_request ON social_support.volunteer_matches
--   FOR INSERT TO authenticated
--   WITH CHECK (
--     request_id IN (
--       SELECT ar.id FROM social_support.assistance_requests ar
--       WHERE ar.requester_id IN (
--         SELECT u.id FROM identity.users u WHERE u.auth_user_id = auth.uid()
--       )
--     )
--   );


-- ---------------------------------------------------------------------
-- 2) Donation roll-up trigger (RECOMMENDED).
--    Keeps fundraising_campaigns.raised_amount_uzs in sync as donations are
--    inserted, so the soc_campaigns view's raised total + progress_pct reflect
--    new donations without a manual recompute. Without this the app refreshes
--    donor_count after a donation but the raised amount only changes when an
--    operator updates the campaign row.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION social_support.bump_campaign_raised()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'social_support', 'pg_temp'
AS $$
BEGIN
  IF NEW.campaign_id IS NOT NULL THEN
    UPDATE social_support.fundraising_campaigns
       SET raised_amount_uzs = COALESCE(raised_amount_uzs, 0) + NEW.amount_uzs
     WHERE id = NEW.campaign_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bump_campaign_raised ON social_support.donations;
CREATE TRIGGER trg_bump_campaign_raised
  AFTER INSERT ON social_support.donations
  FOR EACH ROW EXECUTE FUNCTION social_support.bump_campaign_raised();
