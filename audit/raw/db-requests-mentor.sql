-- ============================================================================
-- db-requests-mentor.sql  (DRAFT — DO NOT EXECUTE without DB-owner review)
-- Feature: mentor  (/dashboard/mentor)
-- Author : mentor remediation agent
-- ----------------------------------------------------------------------------
-- The mentor feature is fully functional against the EXISTING live schema with
-- NO migration required:
--   * mh_mood_entries     (public bridge view → mental_health.mood_entries)  S/I
--   * mh_journal_entries  (public bridge view → mental_health.journal_entries) S/I
--   * public.goals        (full own CRUD; columns title/description/category/
--                          target_date/status/progress/created_at/updated_at)
--   * public.mentor_conversations (user-scoped; messages jsonb, model_used,
--                          tokens_used, feedback_rating)
--   * edge fn 'ai-chat'   (DEPLOYED)
--
-- Everything below is OPTIONAL polish. Until/unless applied, the app stays
-- honest: the 3 wellness areas without a dedicated column (social/pain/
-- nutrition) are encoded into mh_mood_entries.factors[] as "area:value" tags
-- (see mentorApi.ts encodeWellnessFactors/decodeWellnessFactors). energy and
-- sleep already map to real columns (energy_level, sleep_quality).
-- ============================================================================


-- ----------------------------------------------------------------------------
-- OPTIONAL 1: dedicated wellness jsonb column on the mood-entry source table.
-- Rationale: storing social/pain/nutrition in factors[] as string tags works
-- and is queryable, but a typed jsonb column is cleaner and avoids overloading
-- the free-form factors array. Additive + nullable → zero impact on existing
-- rows or RLS. App code can adopt it later behind a feature check; today it
-- gracefully falls back to factors[].
--
-- Adjust the schema/table name to match the real source of mh_mood_entries
-- (the bridge view points at mental_health.mood_entries).
--
-- ALTER TABLE mental_health.mood_entries
--   ADD COLUMN IF NOT EXISTS wellness jsonb;   -- e.g. {"social":4,"pain":2,"nutrition":5}
--
-- COMMENT ON COLUMN mental_health.mood_entries.wellness IS
--   'Per-area daily wellness sub-scores (1-5) keyed by area: social/pain/nutrition. '
--   'energy/sleep continue to use energy_level/sleep_quality columns.';
--
-- If mh_mood_entries is a view that does NOT already select all source columns,
-- recreate it to expose the new column (additive):
--
-- CREATE OR REPLACE VIEW public.mh_mood_entries AS
--   SELECT id, user_id, mood_score, mood_emoji, factors, notes, activities,
--          sleep_quality, energy_level, wellness, created_at
--   FROM mental_health.mood_entries
--   WHERE user_id = auth.uid();   -- keep existing RLS/where semantics


-- ----------------------------------------------------------------------------
-- OPTIONAL 2: index to speed up the per-user "recent check-ins" read used by
-- streak/trend/avg-mood aggregates (loadCheckIns orders by created_at desc).
-- Additive, no behavioural change.
--
-- CREATE INDEX IF NOT EXISTS idx_mood_entries_user_created
--   ON mental_health.mood_entries (user_id, created_at DESC);


-- ----------------------------------------------------------------------------
-- OPTIONAL 3: index for the single rolling mentor conversation lookup
-- (loadMentorConversation filters user_id + module='mentor', newest first).
--
-- CREATE INDEX IF NOT EXISTS idx_mentor_conversations_user_module_created
--   ON public.mentor_conversations (user_id, module, created_at DESC);


-- ----------------------------------------------------------------------------
-- NOTE: No new RLS policies are requested. All access stays inside the existing
-- auth.uid() = user_id policies on goals / mentor_conversations and the
-- user-scoped bridge views. No grants, no role changes.
-- ============================================================================
