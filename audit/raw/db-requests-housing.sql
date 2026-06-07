-- =====================================================================
-- db-requests-housing.sql  (DRAFT — DO NOT EXECUTE from the web app)
--
-- Additive DB objects the `housing` feature depends on. Authored by the
-- housing feature agent. Review + apply via a proper migration.
--
-- Context (verified against the seeded live DB):
--   * Base tables live in the `housing` schema (see
--     supabase/migrations/202604220001100_tourism_housing_schema.sql):
--       housing.properties, housing.adaptation_services,
--       housing.favorites, housing.inquiries
--     RLS is enabled with: public SELECT on the two catalogue tables and
--     user-scoped (auth.uid() = user_id) SELECT/INSERT/DELETE on favorites
--     and SELECT/INSERT on inquiries.
--   * The web app reads/writes via PostgREST, which only exposes the
--     `public` schema. The app therefore targets PUBLIC bridge views named
--     hou_properties / hou_adaptation_services / hou_favorites /
--     hou_inquiries. The mission confirms these views EXIST and are SEEDED
--     in the live DB (hou_properties: 5 listings; hou_adaptation_services:
--     4 services), so NO migration was required for the current build.
--   * This file exists only to make the repo self-describing: it records the
--     exact shape of the bridge views the housing UI relies on so a future
--     migration can recreate them in a fresh environment. It is NOT executed
--     by the app and adds nothing destructive.
--
-- IMPORTANT: These statements are idempotent (CREATE OR REPLACE VIEW) and
-- additive. They assume the base `housing.*` tables already exist. Do not run
-- against the live project without review — the live views are already present.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) hou_properties — public read of available, listed properties.
--    Mirrors PropertyRow in housingApi.ts (no owner_id exposed).
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW public.hou_properties
WITH (security_invoker = true) AS
SELECT
  id, slug, title, description,
  property_type, listing_type, location, latitude, longitude,
  rooms, area_sqm, floor, price_uzs, price_type,
  accessibility_features,
  has_elevator, has_ramp, has_wide_doors, has_accessible_bathroom, has_parking,
  images, contact_phone, contact_name,
  rating, review_count, verified, available,
  created_at
FROM housing.properties;

COMMENT ON VIEW public.hou_properties IS
  'Public bridge view over housing.properties for PostgREST. security_invoker '
  'defers to base-table RLS (public SELECT). owner_id intentionally omitted.';


-- ---------------------------------------------------------------------
-- 2) hou_adaptation_services — public read of adaptation services.
--    Mirrors AdaptationServiceRow in housingApi.ts.
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW public.hou_adaptation_services
WITH (security_invoker = true) AS
SELECT
  id, title, description, service_type, price_from, duration_days,
  provider_name, provider_phone, warranty_months, subsidy_eligible,
  rating, review_count, created_at
FROM housing.adaptation_services;

COMMENT ON VIEW public.hou_adaptation_services IS
  'Public bridge view over housing.adaptation_services for PostgREST.';


-- ---------------------------------------------------------------------
-- 3) hou_favorites — user-scoped favorites (SELECT/INSERT/DELETE own rows).
--    Mirrors FavoriteRow in housingApi.ts. RLS on the base table restricts
--    rows to auth.uid() = user_id; security_invoker keeps that enforcement.
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW public.hou_favorites
WITH (security_invoker = true) AS
SELECT user_id, property_id, created_at
FROM housing.favorites;

COMMENT ON VIEW public.hou_favorites IS
  'Public bridge view over housing.favorites. security_invoker enforces the '
  'user-scoped RLS policies (own rows only) on SELECT/INSERT/DELETE.';


-- ---------------------------------------------------------------------
-- 4) hou_inquiries — user-scoped inquiries (SELECT/INSERT own rows).
--    Mirrors InquiryRow in housingApi.ts. An inquiry targets exactly one of
--    property_id / service_id; the app enforces that with a zod .refine, and
--    rows are always inserted with status 'pending' (honest, no fake reply).
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW public.hou_inquiries
WITH (security_invoker = true) AS
SELECT id, user_id, property_id, service_id, message, status, created_at
FROM housing.inquiries;

COMMENT ON VIEW public.hou_inquiries IS
  'Public bridge view over housing.inquiries. security_invoker enforces the '
  'user-scoped RLS policies (own rows only) on SELECT/INSERT.';


-- ---------------------------------------------------------------------
-- 5) Grants. Catalogue views are readable by anon + authenticated; the
--    user-scoped views are restricted to authenticated callers (RLS on the
--    base table still constrains them to their own rows).
-- ---------------------------------------------------------------------
GRANT SELECT ON public.hou_properties          TO anon, authenticated;
GRANT SELECT ON public.hou_adaptation_services TO anon, authenticated;

GRANT SELECT, INSERT, DELETE ON public.hou_favorites  TO authenticated;
GRANT SELECT, INSERT          ON public.hou_inquiries TO authenticated;

-- OPTIONAL (only if the inquiries "exactly one target" rule should be enforced
-- at the DB level too — the app already enforces it client-side via zod):
-- ALTER TABLE housing.inquiries
--   ADD CONSTRAINT hou_inquiries_one_target_chk
--   CHECK ((property_id IS NOT NULL) <> (service_id IS NOT NULL)) NOT VALID;
-- (NOT VALID so existing rows are unaffected; VALIDATE later after backfill.)
