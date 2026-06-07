-- ============================================================
-- USL Translator: public PostgREST bridge views + grants
--
-- PostgREST only exposes the `public` schema; the usl_translator.*
-- tables are reached through security_invoker views so the existing
-- RLS policies on the underlying tables still apply (user_id = auth.uid()).
-- Mirrors the established mh_* bridge-view pattern used by mental-health.
-- Additive only. No data mutated.
-- ============================================================

-- Underlying-table grants (required for security_invoker writes).
-- RLS still gates row visibility/writes per existing policies.
GRANT USAGE ON SCHEMA usl_translator TO anon, authenticated;

GRANT SELECT ON usl_translator.signs TO anon, authenticated;

GRANT SELECT, INSERT ON usl_translator.translation_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON usl_translator.learning_progress TO authenticated;
GRANT SELECT, INSERT ON usl_translator.sign_attempts TO authenticated;
GRANT SELECT, INSERT ON usl_translator.contributions TO authenticated;

-- ── Bridge views (security_invoker so caller's RLS applies) ──

CREATE OR REPLACE VIEW public.usl_signs
  WITH (security_invoker = true) AS
  SELECT id, word, category, description, hand_shape, movement, location,
         video_url, animation_data, difficulty_level, usage_frequency,
         is_active, created_at
  FROM usl_translator.signs;

CREATE OR REPLACE VIEW public.usl_translation_sessions
  WITH (security_invoker = true) AS
  SELECT id, user_id, session_type, input_data, output_data,
         accuracy_score, duration_seconds, created_at
  FROM usl_translator.translation_sessions;

CREATE OR REPLACE VIEW public.usl_learning_progress
  WITH (security_invoker = true) AS
  SELECT id, user_id, lesson_id, level, signs_learned, score,
         completed, started_at, completed_at
  FROM usl_translator.learning_progress;

CREATE OR REPLACE VIEW public.usl_sign_attempts
  WITH (security_invoker = true) AS
  SELECT id, user_id, sign_id, recognized_correctly, confidence_score,
         attempt_data, created_at
  FROM usl_translator.sign_attempts;

CREATE OR REPLACE VIEW public.usl_contributions
  WITH (security_invoker = true) AS
  SELECT id, contributor_id, word, category, video_url, description,
         status, reviewer_notes, created_at, reviewed_at
  FROM usl_translator.contributions;

-- ── View grants ──
GRANT SELECT ON public.usl_signs TO anon, authenticated;
GRANT SELECT, INSERT ON public.usl_translation_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.usl_learning_progress TO authenticated;
GRANT SELECT, INSERT ON public.usl_sign_attempts TO authenticated;
GRANT SELECT, INSERT ON public.usl_contributions TO authenticated;

-- ── Honest aggregate stats (real counts from seeded dictionary) ──
CREATE OR REPLACE FUNCTION public.usl_dictionary_stats()
RETURNS TABLE (total_signs bigint, total_categories bigint, by_category jsonb)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = usl_translator, public
AS $$
  SELECT
    (SELECT count(*) FROM usl_translator.signs WHERE is_active),
    (SELECT count(DISTINCT category) FROM usl_translator.signs WHERE is_active),
    COALESCE(
      (SELECT jsonb_object_agg(category, c)
       FROM (
         SELECT category, count(*) AS c
         FROM usl_translator.signs
         WHERE is_active
         GROUP BY category
       ) s),
      '{}'::jsonb
    );
$$;

GRANT EXECUTE ON FUNCTION public.usl_dictionary_stats() TO anon, authenticated;
