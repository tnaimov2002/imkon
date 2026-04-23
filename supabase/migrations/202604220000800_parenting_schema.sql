-- ═══════════════════════════════════════════════════
-- IMKON Ota-Onalik — Database Schema
-- Phase K Migration
-- ═══════════════════════════════════════════════════

CREATE SCHEMA IF NOT EXISTS parenting;

-- ── Parent Profiles ──────────────────────────────
CREATE TABLE IF NOT EXISTS parenting.parent_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  parent_type TEXT[],
  children JSONB,
  partner_disabled BOOLEAN,
  single_parent BOOLEAN,
  grandparent_involvement TEXT,
  household_composition JSONB,
  support_network JSONB,
  main_challenges TEXT[],
  biggest_wins TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Resources ────────────────────────────────────
CREATE TABLE IF NOT EXISTS parenting.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  title JSONB NOT NULL,
  content_md JSONB,
  resource_type TEXT,
  target_audience TEXT[],
  topics TEXT[],
  disability_relevance TEXT[],
  author_type TEXT,
  author_id UUID,
  has_video BOOLEAN DEFAULT FALSE,
  has_audio BOOLEAN DEFAULT FALSE,
  has_sign_language BOOLEAN DEFAULT FALSE,
  is_simple_language BOOLEAN DEFAULT FALSE,
  view_count INT DEFAULT 0,
  helpful_count INT DEFAULT 0,
  published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Coaching Conversations ───────────────────────
CREATE TABLE IF NOT EXISTS parenting.coaching_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  topic TEXT,
  question TEXT,
  ai_response TEXT,
  resources_referenced UUID[],
  was_helpful BOOLEAN,
  followup_actions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Community Groups ─────────────────────────────
CREATE TABLE IF NOT EXISTS parenting.community_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name JSONB NOT NULL,
  description JSONB,
  group_type TEXT,
  member_count INT DEFAULT 0,
  post_count INT DEFAULT 0,
  moderator_ids UUID[],
  rules JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Community Posts ──────────────────────────────
CREATE TABLE IF NOT EXISTS parenting.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES parenting.community_groups(id),
  user_id UUID NOT NULL,
  title TEXT,
  body TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  like_count INT DEFAULT 0,
  reply_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Meetups ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS parenting.meetups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title JSONB NOT NULL,
  description JSONB,
  meeting_type TEXT,
  schedule JSONB,
  location TEXT,
  max_participants INT,
  current_participants INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════════
-- RLS POLICIES
-- ══════════════════════════════════════════════════

ALTER TABLE parenting.parent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE parenting.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE parenting.coaching_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE parenting.community_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE parenting.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE parenting.meetups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON parenting.parent_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own profile" ON parenting.parent_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile" ON parenting.parent_profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view published resources" ON parenting.resources FOR SELECT USING (published = true);

CREATE POLICY "Users view own conversations" ON parenting.coaching_conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create conversations" ON parenting.coaching_conversations FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view groups" ON parenting.community_groups FOR SELECT USING (true);
CREATE POLICY "Anyone can view posts" ON parenting.community_posts FOR SELECT USING (true);
CREATE POLICY "Users create posts" ON parenting.community_posts FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view meetups" ON parenting.meetups FOR SELECT USING (true);

-- ══════════════════════════════════════════════════
-- INDEXES
-- ══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_pr_profiles_user ON parenting.parent_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_pr_resources_type ON parenting.resources(resource_type);
CREATE INDEX IF NOT EXISTS idx_pr_resources_audience ON parenting.resources USING gin(target_audience);
CREATE INDEX IF NOT EXISTS idx_pr_coaching_user ON parenting.coaching_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_pr_posts_group ON parenting.community_posts(group_id);
CREATE INDEX IF NOT EXISTS idx_pr_posts_user ON parenting.community_posts(user_id);
