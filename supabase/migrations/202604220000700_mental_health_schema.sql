-- ═══════════════════════════════════════════════════
-- IMKON Ruhiy Salomatlik — Database Schema
-- Phase L Migration
-- ═══════════════════════════════════════════════════

CREATE SCHEMA IF NOT EXISTS mental_health;

-- ── Assessments ──────────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  assessment_type TEXT NOT NULL, -- 'PHQ9', 'GAD7', 'PCL5', etc.
  answers JSONB NOT NULL,
  total_score INT NOT NULL,
  severity TEXT,
  suicidal_flag BOOLEAN DEFAULT FALSE,
  crisis_referred BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Mood Entries ─────────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.mood_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  mood_score INT NOT NULL CHECK (mood_score BETWEEN 1 AND 7),
  mood_emoji TEXT,
  factors TEXT[],
  notes TEXT,
  activities TEXT[],
  sleep_quality INT,
  energy_level INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Therapists ───────────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.therapists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  title TEXT,
  specializations TEXT[],
  approaches TEXT[],
  experience_years INT,
  languages TEXT[],
  disability_experience TEXT,
  online BOOLEAN DEFAULT TRUE,
  in_person BOOLEAN DEFAULT FALSE,
  location TEXT,
  price_uzs INT,
  rating DECIMAL(2,1),
  verified BOOLEAN DEFAULT FALSE,
  accessibility_features TEXT[],
  contact_info JSONB,
  bio JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Support Groups ───────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.support_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name JSONB NOT NULL,
  description JSONB,
  group_type TEXT,
  format TEXT, -- 'virtual', 'in-person', 'hybrid'
  schedule JSONB,
  facilitator_name TEXT,
  member_count INT DEFAULT 0,
  max_members INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Safety Plans ─────────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.safety_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  warning_signs TEXT[],
  coping_strategies TEXT[],
  reasons_for_living TEXT[],
  people_to_contact JSONB,
  professional_contacts JSONB,
  environment_safety TEXT[],
  is_active BOOLEAN DEFAULT TRUE,
  last_reviewed TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Crisis Events ────────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.crisis_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  event_type TEXT, -- 'suicidal_ideation', 'self_harm', 'panic_attack', etc.
  severity TEXT,
  action_taken TEXT,
  called_helpline BOOLEAN DEFAULT FALSE,
  resolution TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Journal Entries ──────────────────────────────
CREATE TABLE IF NOT EXISTS mental_health.journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  entry_type TEXT, -- 'free_write', 'gratitude', 'mood', 'thought_record'
  content TEXT,
  gratitude_items TEXT[],
  thought_record JSONB,
  mood_at_time INT,
  is_private BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════════
-- RLS POLICIES
-- ══════════════════════════════════════════════════

ALTER TABLE mental_health.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health.mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health.therapists ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health.support_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health.safety_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health.crisis_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health.journal_entries ENABLE ROW LEVEL SECURITY;

-- Assessments: users own data only
CREATE POLICY "Users view own assessments" ON mental_health.assessments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create assessments" ON mental_health.assessments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Mood: users own data only
CREATE POLICY "Users view own mood" ON mental_health.mood_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create mood" ON mental_health.mood_entries FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Therapists: public read
CREATE POLICY "Anyone can view therapists" ON mental_health.therapists FOR SELECT USING (is_active = true);

-- Support groups: public read
CREATE POLICY "Anyone can view groups" ON mental_health.support_groups FOR SELECT USING (is_active = true);

-- Safety plans: STRICT user-only
CREATE POLICY "Users view own safety plan" ON mental_health.safety_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create safety plan" ON mental_health.safety_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update safety plan" ON mental_health.safety_plans FOR UPDATE USING (auth.uid() = user_id);

-- Crisis events: user-only
CREATE POLICY "Users view own crisis events" ON mental_health.crisis_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create crisis event" ON mental_health.crisis_events FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Journal: STRICT user-only
CREATE POLICY "Users view own journal" ON mental_health.journal_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create journal" ON mental_health.journal_entries FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- INDEXES
-- ══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_mh_assessments_user ON mental_health.assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_mh_assessments_type ON mental_health.assessments(assessment_type);
CREATE INDEX IF NOT EXISTS idx_mh_assessments_suicidal ON mental_health.assessments(suicidal_flag) WHERE suicidal_flag = true;
CREATE INDEX IF NOT EXISTS idx_mh_mood_user ON mental_health.mood_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_mh_mood_date ON mental_health.mood_entries(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mh_therapists_spec ON mental_health.therapists USING gin(specializations);
CREATE INDEX IF NOT EXISTS idx_mh_safety_user ON mental_health.safety_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_mh_crisis_user ON mental_health.crisis_events(user_id);
CREATE INDEX IF NOT EXISTS idx_mh_journal_user ON mental_health.journal_entries(user_id);
