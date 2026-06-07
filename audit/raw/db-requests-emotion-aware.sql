-- ============================================================
-- Emotion-Aware: public PostgREST bridge views + grants (DRAFT)
--
-- STATUS: DRAFT — NOT EXECUTED. Hand to a DB owner to apply.
--
-- WHY: PostgREST (the supabase-js client) only exposes the `public` schema.
-- The privacy-critical emotion-aware data lives in the `emotion_aware.*`
-- schema (see supabase/migrations/202604220000500_emotion_twin_schema.sql),
-- so the web client currently cannot read or write any of it. These
-- security_invoker bridge views surface the tables under `public.emo_*`
-- WITHOUT weakening security: every view runs as the *caller*, so the
-- existing RLS policies on the underlying tables (auth.uid() = user_id)
-- still gate every row. Mirrors the established usl_* / mh_* bridge pattern
-- already in this repo (202604220001250_usl_translator_public_bridge.sql).
--
-- The web feature (apps/web/src/features/emotion-aware) reads/writes via
-- these `public.emo_*` names through supabaseAny. Until this is applied the
-- service layer feature-detects the missing relation (PGRST205 / 42P01) and
-- renders an honest "detection backend not yet provisioned" state — no
-- fabricated data is ever shown.
--
-- Additive only. No data mutated. Safe to run multiple times.
-- ============================================================

-- ── Schema usage + underlying-table grants (RLS still applies) ──
GRANT USAGE ON SCHEMA emotion_aware TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON emotion_aware.user_config       TO authenticated;
GRANT SELECT,                 DELETE ON emotion_aware.state_inferences  TO authenticated;
GRANT SELECT,                 DELETE ON emotion_aware.adaptations_log   TO authenticated;
GRANT SELECT, INSERT,         DELETE ON emotion_aware.user_feedback     TO authenticated;

-- ── Bridge views (security_invoker => caller's RLS applies) ──

CREATE OR REPLACE VIEW public.emo_user_config
  WITH (security_invoker = true) AS
  SELECT user_id, enabled, enabled_sources, camera_permission,
         microphone_permission, adaptations_allowed, data_retention_days,
         last_calibrated_at, baseline_data, created_at
  FROM emotion_aware.user_config;

CREATE OR REPLACE VIEW public.emo_state_inferences
  WITH (security_invoker = true) AS
  SELECT id, user_id, inferred_state, state_probabilities, confidence,
         contributing_signals, adaptations_applied, user_corrected,
         user_correction, context_url, inferred_at
  FROM emotion_aware.state_inferences;

CREATE OR REPLACE VIEW public.emo_adaptations_log
  WITH (security_invoker = true) AS
  SELECT id, user_id, adaptation_type, reason, user_accepted,
         user_feedback, applied_at
  FROM emotion_aware.adaptations_log;

CREATE OR REPLACE VIEW public.emo_user_feedback
  WITH (security_invoker = true) AS
  SELECT id, user_id, inference_id, feedback_type, feedback_text, created_at
  FROM emotion_aware.user_feedback;

-- ── View grants ──
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emo_user_config      TO authenticated;
GRANT SELECT,                 DELETE ON public.emo_state_inferences TO authenticated;
GRANT SELECT,                 DELETE ON public.emo_adaptations_log  TO authenticated;
GRANT SELECT, INSERT,         DELETE ON public.emo_user_feedback    TO authenticated;

-- NOTE on UPSERT: the client persists config with .upsert(..., { onConflict: 'user_id' }).
-- emotion_aware.user_config already has user_id as PRIMARY KEY, so the ON CONFLICT
-- target resolves correctly through the view. No extra constraint is required.

-- NOTE on DELETE-my-data: the client issues real DELETEs against emo_state_inferences,
-- emo_adaptations_log, emo_user_feedback and emo_user_config (all scoped to
-- auth.uid() = user_id by the base-table RLS). user_feedback references
-- state_inferences(id); the migration created that FK WITHOUT ON DELETE CASCADE,
-- so the client deletes children (feedback) before parents (inferences). If you
-- prefer DB-enforced cascade instead, apply:
--   ALTER TABLE emotion_aware.user_feedback
--     DROP CONSTRAINT IF EXISTS user_feedback_inference_id_fkey,
--     ADD  CONSTRAINT user_feedback_inference_id_fkey
--       FOREIGN KEY (inference_id) REFERENCES emotion_aware.state_inferences(id)
--       ON DELETE CASCADE;
