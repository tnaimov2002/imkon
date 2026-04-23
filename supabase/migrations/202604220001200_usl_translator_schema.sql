CREATE SCHEMA IF NOT EXISTS usl_translator;

-- Sign dictionary entries
CREATE TABLE IF NOT EXISTS usl_translator.signs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word TEXT NOT NULL,
  category TEXT NOT NULL,
  description JSONB,
  hand_shape TEXT,
  movement TEXT,
  location TEXT,
  video_url TEXT,
  animation_data JSONB,
  difficulty_level TEXT DEFAULT 'beginner',
  usage_frequency INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Translation sessions
CREATE TABLE IF NOT EXISTS usl_translator.translation_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  session_type TEXT NOT NULL, -- 'sign-to-text', 'text-to-sign', 'two-way'
  input_data JSONB,
  output_data JSONB,
  accuracy_score DECIMAL(3,2),
  duration_seconds INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Learning progress
CREATE TABLE IF NOT EXISTS usl_translator.learning_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  lesson_id TEXT NOT NULL,
  level TEXT NOT NULL,
  signs_learned TEXT[],
  score INT DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- User sign attempts (practice)
CREATE TABLE IF NOT EXISTS usl_translator.sign_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  sign_id UUID REFERENCES usl_translator.signs(id),
  recognized_correctly BOOLEAN,
  confidence_score DECIMAL(3,2),
  attempt_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Community contributions (new signs)
CREATE TABLE IF NOT EXISTS usl_translator.contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contributor_id UUID NOT NULL,
  word TEXT NOT NULL,
  category TEXT,
  video_url TEXT,
  description TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- RLS
ALTER TABLE usl_translator.signs ENABLE ROW LEVEL SECURITY;
ALTER TABLE usl_translator.translation_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usl_translator.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE usl_translator.sign_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE usl_translator.contributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read signs" ON usl_translator.signs FOR SELECT USING (is_active = true);
CREATE POLICY "Users own translation sessions" ON usl_translator.translation_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create translation sessions" ON usl_translator.translation_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users own learning progress" ON usl_translator.learning_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create learning progress" ON usl_translator.learning_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update learning progress" ON usl_translator.learning_progress FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users own sign attempts" ON usl_translator.sign_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create sign attempts" ON usl_translator.sign_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users submit contributions" ON usl_translator.contributions FOR INSERT WITH CHECK (auth.uid() = contributor_id);
CREATE POLICY "Users view own contributions" ON usl_translator.contributions FOR SELECT USING (auth.uid() = contributor_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_usl_signs_category ON usl_translator.signs(category);
CREATE INDEX IF NOT EXISTS idx_usl_signs_word ON usl_translator.signs(word);
CREATE INDEX IF NOT EXISTS idx_usl_sessions_user ON usl_translator.translation_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_usl_progress_user ON usl_translator.learning_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_usl_attempts_user ON usl_translator.sign_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_usl_contributions_status ON usl_translator.contributions(status) WHERE status = 'pending';
