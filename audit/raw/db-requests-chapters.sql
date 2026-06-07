-- ============================================================================
-- db-requests-chapters.sql  (DRAFT — NOT EXECUTED by the agent)
-- Feature: chapters  (/dashboard/chapters)
--
-- Context (verified against the live DB on review):
--   * public.chapters            — base table, EMPTY. SELECT policy:
--        "Chapters viewable by all" USING (is_active = true).
--     The UI renders an honest empty state until rows exist. Seed ~6 regional
--     chapters below so the directory has real content.
--   * public.chapter_memberships — base table, EMPTY. ALL policy:
--        "Members manage own membership" USING (auth.uid() = user_id).
--     The Join flow inserts a real membership row directly. No seed.
--   * public.events              — 4 real rows; chapter detail filters events
--     by the chapter's city (events.city). No events.chapter_id FK exists in
--     the live schema, so matching is by city. See note (2) for a tighter link.
--
-- Columns present on public.chapters (verified):
--   id, name, region, city, description, leader_id, member_count,
--   contact_email, contact_phone, meeting_schedule, is_active, created_at
--
-- These statements are additive (INSERT only) and guarded against duplicates.
-- Cities are chosen to match existing events.city values where possible
-- (Toshkent, Samarqand) so chapter detail shows real upcoming events.
-- ============================================================================

INSERT INTO public.chapters (name, region, city, description, member_count, meeting_schedule, is_active)
SELECT * FROM (VALUES
  ('IMKON Toshkent shahri', 'Toshkent shahri', 'Toshkent',
   'Poytaxt bo''limi — haftalik uchrashuvlar, advocacy va resurslar.',
   0, 'Har hafta, shanba 15:00', true),
  ('IMKON Samarqand', 'Samarqand', 'Samarqand',
   'Samarqand viloyati bo''limi — mahalliy tadbirlar va hamkorlik.',
   0, 'Har oyda 2 marta', true),
  ('IMKON Buxoro', 'Buxoro', 'Buxoro',
   'Buxoro viloyati bo''limi — jamoa va resurs almashinuvi.',
   0, 'Oyiga 1 marta', true),
  ('IMKON Farg''ona', 'Farg''ona', 'Farg''ona',
   'Farg''ona vodiysi bo''limi — keng jamoa va tadbirlar.',
   0, 'Har oyda 2 marta', true),
  ('IMKON Xorazm', 'Xorazm', 'Xorazm',
   'Xorazm viloyati bo''limi — mahalliy yetakchilik va yordam.',
   0, 'Oyiga 1 marta', true),
  ('IMKON Qoraqalpog''iston', 'Qoraqalpog''iston', 'Nukus',
   'Qoraqalpog''iston bo''limi — hududiy jamoa va resurslar.',
   0, 'Oyiga 1 marta', true)
) AS v(name, region, city, description, member_count, meeting_schedule, is_active)
WHERE NOT EXISTS (
  SELECT 1 FROM public.chapters c WHERE c.name = v.name
);

-- ----------------------------------------------------------------------------
-- NOTE (1): member_count maintenance
--   member_count is denormalized. To keep it accurate as people join, add a
--   trigger on public.chapter_memberships (AFTER INSERT/DELETE) that updates
--   public.chapters.member_count, or compute counts in a view. The app reads
--   member_count directly today.
-- ----------------------------------------------------------------------------
-- CREATE OR REPLACE FUNCTION public.sync_chapter_member_count() RETURNS trigger AS $$
-- BEGIN
--   IF (TG_OP = 'INSERT') THEN
--     UPDATE public.chapters SET member_count = member_count + 1 WHERE id = NEW.chapter_id;
--   ELSIF (TG_OP = 'DELETE') THEN
--     UPDATE public.chapters SET member_count = GREATEST(member_count - 1, 0) WHERE id = OLD.chapter_id;
--   END IF;
--   RETURN NULL;
-- END; $$ LANGUAGE plpgsql SECURITY DEFINER;
-- CREATE TRIGGER trg_sync_chapter_member_count
--   AFTER INSERT OR DELETE ON public.chapter_memberships
--   FOR EACH ROW EXECUTE FUNCTION public.sync_chapter_member_count();

-- ----------------------------------------------------------------------------
-- NOTE (2): tighter event→chapter linkage (optional)
--   The app matches a chapter's upcoming events by events.city = chapters.city.
--   For a precise link, add events.chapter_id uuid REFERENCES public.chapters(id)
--   and backfill, then the app can filter by chapter_id instead of city.
-- ----------------------------------------------------------------------------
-- ALTER TABLE public.events ADD COLUMN IF NOT EXISTS chapter_id uuid REFERENCES public.chapters(id);
