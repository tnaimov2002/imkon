-- ═══════════════════════════════════════════════════
-- IMKON Sport va Fitness — Database Schema
-- Phase F Migration
-- ═══════════════════════════════════════════════════

-- Create sports schema
CREATE SCHEMA IF NOT EXISTS sports;

-- ── Activities ────────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL,
  category TEXT,
  description_md JSONB,
  benefits JSONB,
  adaptations JSONB,
  equipment_required JSONB,
  equipment_optional JSONB,
  skill_levels JSONB,
  is_paralympic BOOLEAN DEFAULT FALSE,
  is_competitive BOOLEAN DEFAULT FALSE,
  suitable_for_disabilities TEXT[],
  popularity_score INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Trainers ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.trainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  full_name TEXT NOT NULL,
  photo_url TEXT,
  bio JSONB,
  specializations JSONB,
  certifications JSONB,
  paralympic_credentials JSONB,
  years_experience INT,
  disabilities_experience TEXT[],
  activities_coached UUID[],
  languages TEXT[],
  coaching_philosophy TEXT,
  notable_clients JSONB,
  pricing JSONB,
  availability_schedule JSONB,
  offers_online BOOLEAN DEFAULT FALSE,
  offers_in_person BOOLEAN DEFAULT TRUE,
  location TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  rating NUMERIC(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  sessions_completed INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Programs ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL,
  description JSONB,
  target_goal TEXT,
  duration_weeks INT,
  difficulty_level TEXT,
  activities_covered UUID[],
  requirements JSONB,
  medical_clearance_required BOOLEAN DEFAULT FALSE,
  weekly_structure JSONB,
  videos JSONB,
  created_by UUID,
  is_free BOOLEAN DEFAULT TRUE,
  price_uzs BIGINT,
  enrollment_count INT DEFAULT 0,
  completion_rate NUMERIC(3,2),
  rating NUMERIC(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── User Programs ─────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.user_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  program_id UUID REFERENCES sports.programs(id),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  current_week INT DEFAULT 1,
  completed_at TIMESTAMPTZ,
  progress_data JSONB,
  feedback JSONB,
  modifications JSONB
);

-- ── Workout Sessions ──────────────────────────────
CREATE TABLE IF NOT EXISTS sports.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  activity_id UUID REFERENCES sports.activities(id),
  program_id UUID REFERENCES sports.programs(id),
  trainer_id UUID REFERENCES sports.trainers(id),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_minutes INT,
  perceived_effort INT,
  metrics_captured JSONB,
  injuries_reported JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Teams ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sport_activity_id UUID REFERENCES sports.activities(id),
  location TEXT,
  coach_id UUID,
  member_count INT DEFAULT 0,
  max_members INT,
  practice_schedule JSONB,
  achievements JSONB,
  is_accepting_members BOOLEAN DEFAULT TRUE,
  contact_info JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Team Members ──────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.team_members (
  team_id UUID REFERENCES sports.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  role TEXT,
  PRIMARY KEY (team_id, user_id)
);

-- ── Events ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sports.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  event_type TEXT,
  sport_activity_id UUID REFERENCES sports.activities(id),
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  location TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  description JSONB,
  registration_required BOOLEAN DEFAULT FALSE,
  registration_url TEXT,
  entry_fee_uzs BIGINT,
  accessibility_features JSONB,
  organizer TEXT,
  expected_attendees INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════════
-- RLS POLICIES
-- ══════════════════════════════════════════════════

ALTER TABLE sports.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.user_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE sports.events ENABLE ROW LEVEL SECURITY;

-- Public read for catalog tables
CREATE POLICY "Anyone can view activities" ON sports.activities FOR SELECT USING (true);
CREATE POLICY "Anyone can view trainers" ON sports.trainers FOR SELECT USING (true);
CREATE POLICY "Anyone can view programs" ON sports.programs FOR SELECT USING (true);
CREATE POLICY "Anyone can view teams" ON sports.teams FOR SELECT USING (true);
CREATE POLICY "Anyone can view events" ON sports.events FOR SELECT USING (true);

-- User-scoped for personal data
CREATE POLICY "Users can view own programs" ON sports.user_programs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own programs" ON sports.user_programs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own programs" ON sports.user_programs FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own workouts" ON sports.workout_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own workouts" ON sports.workout_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own workouts" ON sports.workout_sessions FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view team members" ON sports.team_members FOR SELECT USING (true);
CREATE POLICY "Users can join teams" ON sports.team_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can leave teams" ON sports.team_members FOR DELETE USING (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- INDEXES
-- ══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_sports_activities_slug ON sports.activities(slug);
CREATE INDEX IF NOT EXISTS idx_sports_activities_paralympic ON sports.activities(is_paralympic) WHERE is_paralympic = true;
CREATE INDEX IF NOT EXISTS idx_sports_trainers_location ON sports.trainers(location);
CREATE INDEX IF NOT EXISTS idx_sports_trainers_verified ON sports.trainers(verified) WHERE verified = true;
CREATE INDEX IF NOT EXISTS idx_sports_programs_slug ON sports.programs(slug);
CREATE INDEX IF NOT EXISTS idx_sports_user_programs_user ON sports.user_programs(user_id);
CREATE INDEX IF NOT EXISTS idx_sports_workouts_user ON sports.workout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sports_workouts_date ON sports.workout_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_sports_teams_sport ON sports.teams(sport_activity_id);
CREATE INDEX IF NOT EXISTS idx_sports_events_date ON sports.events(start_at);
CREATE INDEX IF NOT EXISTS idx_sports_events_type ON sports.events(event_type);
