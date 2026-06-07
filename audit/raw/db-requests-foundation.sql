-- ============================================================================
-- db-requests-foundation.sql  (DRAFT — NOT EXECUTED by the agent)
-- Feature: foundation  (/dashboard/foundation)
--
-- Context (verified against the live DB on review):
--   * public.soc_campaigns  — VIEW, 13 real verified rows. The foundation UI
--     reads campaigns/programs from this view today. No seed needed.
--   * public.campaigns       — base table, EMPTY. SELECT policy:
--        "Campaigns viewable by all" USING (status = 'active').
--     If the foundation wants its own dedicated program rows (separate from the
--     soc_campaigns beneficiary fundraisers), seed public.campaigns below.
--   * public.donations       — base table, EMPTY. INSERT policy:
--        "Users can donate" WITH CHECK (auth.uid() = donor_id).
--     The app records real pledge rows (payment_status='pending'); no seed.
--   * public.platform_statistics — has donations_total_uzs (real). No seed.
--
-- These statements are advisory drafts for a DB owner to review/run. They are
-- additive (INSERT only) and idempotent-guarded where practical.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) OPTIONAL: seed a few foundation program campaigns into public.campaigns
--    so /dashboard/foundation has dedicated grant-program rows in addition to
--    the soc_campaigns beneficiary fundraisers. Amounts are in UZS (so'm).
--    organizer_id left NULL (no FK requirement observed); set to a real
--    foundation account id if desired.
-- ----------------------------------------------------------------------------
INSERT INTO public.campaigns (title, description, goal_amount, raised_amount, category, status, start_date, end_date)
SELECT * FROM (VALUES
  ('IMKON Stipendiyalar fondi',
   'Nogironligi bo''lgan talabalar uchun oliy ta''lim stipendiyalari.',
   500000000::bigint, 0::bigint, 'education', 'active', now(), now() + interval '180 days'),
  ('Accessibility grantlari',
   'Kichik bizneslar va maktablar uchun muhitni moslashtirish grantlari.',
   300000000::bigint, 0::bigint, 'equipment', 'active', now(), now() + interval '180 days'),
  ('Favqulodda yordam fondi',
   'Tibbiy favqulodda holatlar va asbob-uskunalar uchun tezkor yordam.',
   200000000::bigint, 0::bigint, 'medical', 'active', now(), now() + interval '365 days')
) AS v(title, description, goal_amount, raised_amount, category, status, start_date, end_date)
WHERE NOT EXISTS (
  SELECT 1 FROM public.campaigns c WHERE c.title = v.title
);

-- ----------------------------------------------------------------------------
-- 2) OPTIONAL: a dedicated grant-application table so grant interest is not
--    overloaded onto support.partnership_inquiries.
--    The app currently routes grant applications through the deployed
--    `partnership-inquiry-submit` Edge Function with partnership_type='grant'.
--    If a first-class table is preferred, create it here and add an Edge
--    Function `grant-application-submit` (service-role insert), mirroring the
--    partnership function. RLS: insert via service role only (no client RLS).
-- ----------------------------------------------------------------------------
-- CREATE TABLE IF NOT EXISTS support.grant_applications (
--   id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
--   program_id    text,
--   program_title text,
--   applicant_name  text NOT NULL,
--   applicant_email text NOT NULL,
--   applicant_phone text,
--   message       text,
--   status        text NOT NULL DEFAULT 'new',
--   created_at    timestamptz NOT NULL DEFAULT now()
-- );
-- ALTER TABLE support.grant_applications ENABLE ROW LEVEL SECURITY;
-- -- no client policies: writes happen via a service-role Edge Function only.

-- ----------------------------------------------------------------------------
-- 3) OPTIONAL: a current-partners roster table (the UI currently shows an
--    honest "not yet published" notice instead of fabricating sponsors).
-- ----------------------------------------------------------------------------
-- CREATE TABLE IF NOT EXISTS public.foundation_partners (
--   id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
--   name          text NOT NULL,
--   tier          text NOT NULL,           -- bronze|silver|gold|platinum
--   since         date,
--   logo_url      text,
--   is_public     boolean NOT NULL DEFAULT false,
--   created_at    timestamptz NOT NULL DEFAULT now()
-- );
-- ALTER TABLE public.foundation_partners ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Public partners viewable by all" ON public.foundation_partners
--   FOR SELECT USING (is_public = true);
