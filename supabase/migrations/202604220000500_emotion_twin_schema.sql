CREATE SCHEMA IF NOT EXISTS emotion_aware;

CREATE TABLE IF NOT EXISTS emotion_aware.user_config (
  user_id UUID PRIMARY KEY,
  enabled BOOLEAN DEFAULT FALSE,
  enabled_sources TEXT[],
  camera_permission BOOLEAN DEFAULT FALSE,
  microphone_permission BOOLEAN DEFAULT FALSE,
  adaptations_allowed JSONB,
  data_retention_days INT DEFAULT 30,
  last_calibrated_at TIMESTAMPTZ,
  baseline_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emotion_aware.state_inferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  inferred_state TEXT,
  state_probabilities JSONB,
  confidence NUMERIC(3,2),
  contributing_signals JSONB,
  adaptations_applied JSONB,
  user_corrected BOOLEAN DEFAULT FALSE,
  user_correction TEXT,
  context_url TEXT,
  inferred_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emotion_aware.adaptations_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  adaptation_type TEXT,
  reason TEXT,
  user_accepted BOOLEAN,
  user_feedback TEXT,
  applied_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emotion_aware.user_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  inference_id UUID REFERENCES emotion_aware.state_inferences(id),
  feedback_type TEXT,
  feedback_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE emotion_aware.user_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE emotion_aware.state_inferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE emotion_aware.adaptations_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE emotion_aware.user_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own config" ON emotion_aware.user_config FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own inferences" ON emotion_aware.state_inferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own adaptations" ON emotion_aware.adaptations_log FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own feedback" ON emotion_aware.user_feedback FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_emo_inferences_user ON emotion_aware.state_inferences(user_id);
CREATE INDEX IF NOT EXISTS idx_emo_adaptations_user ON emotion_aware.adaptations_log(user_id);

-- Digital Twin schema
CREATE SCHEMA IF NOT EXISTS twin;

CREATE TABLE IF NOT EXISTS twin.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL,
  data_sources_enabled JSONB,
  personality_calibration JSONB,
  communication_style JSONB,
  values_profile JSONB,
  voice_sample_url TEXT,
  avatar_config JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  family_access_grants UUID[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS twin.scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  category TEXT,
  name JSONB,
  description JSONB,
  context_setup JSONB,
  difficulty_levels JSONB,
  learning_goals JSONB,
  typical_duration_minutes INT,
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS twin.practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  scenario_id UUID REFERENCES twin.scenarios(id),
  difficulty_level TEXT,
  session_duration_minutes INT,
  transcript JSONB,
  user_performance JSONB,
  ai_feedback JSONB,
  key_insights JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS twin.family_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_user_id UUID NOT NULL,
  family_user_id UUID NOT NULL,
  interaction_type TEXT,
  transcript JSONB,
  helpful_rating INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS twin.advocacy_prep (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  situation_description TEXT,
  goals JSONB,
  talking_points JSONB,
  anticipated_objections JSONB,
  rehearsal_sessions JSONB,
  outcome_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE twin.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE twin.scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE twin.practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE twin.family_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE twin.advocacy_prep ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own twin" ON twin.profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Public read scenarios" ON twin.scenarios FOR SELECT USING (published = true);
CREATE POLICY "Users own practice" ON twin.practice_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own family" ON twin.family_interactions FOR ALL USING (auth.uid() = primary_user_id) WITH CHECK (auth.uid() = primary_user_id);
CREATE POLICY "Users own advocacy" ON twin.advocacy_prep FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_twin_profiles_user ON twin.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_twin_practice_user ON twin.practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_twin_family_primary ON twin.family_interactions(primary_user_id);
CREATE INDEX IF NOT EXISTS idx_twin_advocacy_user ON twin.advocacy_prep(user_id);
