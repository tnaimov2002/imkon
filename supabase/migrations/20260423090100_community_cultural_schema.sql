-- ============================================================
-- IMKON Community, Government & Cultural Modules Schema
-- Modules: Foundation, Buddy, Events, Chapters, International,
--          Time Bank, Crisis, Artisanal, Garden, Podcasts,
--          Gaming, Oral History, Multi-Account, Data Portability,
--          Gov Statistics, Research, Animals, Estate
-- ============================================================

-- ── Foundation (Donations) ─────────────────────────────────

CREATE TABLE IF NOT EXISTS public.donations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  donor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  amount BIGINT NOT NULL,
  currency TEXT DEFAULT 'UZS',
  campaign_id UUID,
  message TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  payment_method TEXT,
  payment_status TEXT CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  goal_amount BIGINT NOT NULL,
  raised_amount BIGINT DEFAULT 0,
  category TEXT,
  image_url TEXT,
  organizer_id UUID REFERENCES auth.users(id),
  status TEXT CHECK (status IN ('active', 'completed', 'cancelled')) DEFAULT 'active',
  start_date TIMESTAMPTZ DEFAULT now(),
  end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Donations viewable by donor" ON public.donations FOR SELECT USING (auth.uid() = donor_id OR is_anonymous = false);
CREATE POLICY "Users can donate" ON public.donations FOR INSERT WITH CHECK (auth.uid() = donor_id);
CREATE POLICY "Campaigns viewable by all" ON public.campaigns FOR SELECT USING (status = 'active');

CREATE INDEX IF NOT EXISTS idx_donations_donor ON public.donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);

-- ── Buddy System ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.buddy_matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  buddy_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  match_type TEXT CHECK (match_type IN ('peer_support', 'life_skills', 'social', 'mentorship')) DEFAULT 'peer_support',
  status TEXT CHECK (status IN ('searching', 'matched', 'active', 'completed', 'cancelled')) DEFAULT 'searching',
  interests TEXT[] DEFAULT '{}',
  compatibility_score NUMERIC(3,2),
  notes TEXT,
  matched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.buddy_matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own buddy matches" ON public.buddy_matches FOR ALL USING (auth.uid() = requester_id OR auth.uid() = buddy_id);
CREATE INDEX IF NOT EXISTS idx_buddy_requester ON public.buddy_matches(requester_id);
CREATE INDEX IF NOT EXISTS idx_buddy_status ON public.buddy_matches(status);

-- ── Events ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  location TEXT,
  city TEXT,
  is_online BOOLEAN DEFAULT false,
  meeting_url TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  max_attendees INT,
  is_accessible BOOLEAN DEFAULT true,
  accessibility_features TEXT[] DEFAULT '{}',
  organizer_id UUID REFERENCES auth.users(id),
  image_url TEXT,
  status TEXT CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')) DEFAULT 'upcoming',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  accommodations_needed TEXT,
  status TEXT CHECK (status IN ('registered', 'attended', 'cancelled')) DEFAULT 'registered',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(event_id, user_id)
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events viewable by all" ON public.events FOR SELECT USING (true);
CREATE POLICY "Users manage own registrations" ON public.event_registrations FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_events_start ON public.events(start_time);
CREATE INDEX IF NOT EXISTS idx_events_city ON public.events(city);
CREATE INDEX IF NOT EXISTS idx_event_reg_user ON public.event_registrations(user_id);

-- ── Regional Chapters ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  city TEXT,
  description TEXT,
  leader_id UUID REFERENCES auth.users(id),
  member_count INT DEFAULT 0,
  contact_email TEXT,
  contact_phone TEXT,
  meeting_schedule TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.chapter_memberships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('member', 'volunteer', 'leader', 'admin')) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(chapter_id, user_id)
);

ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapter_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chapters viewable by all" ON public.chapters FOR SELECT USING (is_active = true);
CREATE POLICY "Members manage own membership" ON public.chapter_memberships FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_chapters_region ON public.chapters(region);
CREATE INDEX IF NOT EXISTS idx_chapter_member_user ON public.chapter_memberships(user_id);

-- ── Time Banking ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.time_bank_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  balance_hours NUMERIC(10,2) DEFAULT 0,
  total_earned NUMERIC(10,2) DEFAULT 0,
  total_spent NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.time_bank_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  from_user_id UUID REFERENCES auth.users(id),
  to_user_id UUID REFERENCES auth.users(id),
  hours NUMERIC(10,2) NOT NULL CHECK (hours > 0),
  service_description TEXT,
  category TEXT,
  status TEXT CHECK (status IN ('pending', 'completed', 'disputed', 'cancelled')) DEFAULT 'pending',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.time_bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_bank_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own time bank" ON public.time_bank_accounts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users see own transactions" ON public.time_bank_transactions FOR SELECT USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);
CREATE POLICY "Users create transactions" ON public.time_bank_transactions FOR INSERT WITH CHECK (auth.uid() = from_user_id);

CREATE INDEX IF NOT EXISTS idx_time_bank_user ON public.time_bank_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_time_txn_from ON public.time_bank_transactions(from_user_id);
CREATE INDEX IF NOT EXISTS idx_time_txn_to ON public.time_bank_transactions(to_user_id);

-- ── Crisis Response ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.emergency_contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  relationship TEXT,
  is_primary BOOLEAN DEFAULT false,
  notify_on_crisis BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.emergency_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type TEXT CHECK (plan_type IN ('earthquake', 'medical', 'fire', 'flood', 'general')) DEFAULT 'general',
  steps JSONB DEFAULT '[]',
  supplies_checklist JSONB DEFAULT '[]',
  evacuation_routes TEXT,
  notes TEXT,
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own emergency contacts" ON public.emergency_contacts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own emergency plans" ON public.emergency_plans FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON public.emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_emergency_plans_user ON public.emergency_plans(user_id);

-- ── Artisanal Marketplace ──────────────────────────────────

CREATE TABLE IF NOT EXISTS public.artisan_products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price BIGINT NOT NULL,
  currency TEXT DEFAULT 'UZS',
  category TEXT,
  craft_type TEXT,
  images TEXT[] DEFAULT '{}',
  is_handmade BOOLEAN DEFAULT true,
  region TEXT,
  stock_quantity INT DEFAULT 1,
  is_available BOOLEAN DEFAULT true,
  views_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.artisan_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products viewable by all" ON public.artisan_products FOR SELECT USING (is_available = true);
CREATE POLICY "Sellers manage own products" ON public.artisan_products FOR ALL USING (auth.uid() = seller_id);

CREATE INDEX IF NOT EXISTS idx_artisan_seller ON public.artisan_products(seller_id);
CREATE INDEX IF NOT EXISTS idx_artisan_category ON public.artisan_products(category);

-- ── Podcasts ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.podcast_episodes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  audio_url TEXT NOT NULL,
  transcript TEXT,
  duration_seconds INT,
  speaker_name TEXT,
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  listen_count INT DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.podcast_episodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published episodes viewable by all" ON public.podcast_episodes FOR SELECT USING (is_published = true);

CREATE INDEX IF NOT EXISTS idx_podcast_category ON public.podcast_episodes(category);
CREATE INDEX IF NOT EXISTS idx_podcast_published ON public.podcast_episodes(published_at);

-- ── Research Lab ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.research_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  lead_researcher TEXT,
  institution TEXT,
  status TEXT CHECK (status IN ('recruiting', 'active', 'completed', 'published')) DEFAULT 'recruiting',
  ethics_approved BOOLEAN DEFAULT false,
  participation_criteria TEXT,
  findings_summary TEXT,
  publication_url TEXT,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.research_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Research viewable by all" ON public.research_projects FOR SELECT USING (true);

CREATE INDEX IF NOT EXISTS idx_research_status ON public.research_projects(status);

-- ── Pet Therapy & Assistance Animals ───────────────────────

CREATE TABLE IF NOT EXISTS public.therapy_animals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  species TEXT CHECK (species IN ('dog', 'cat', 'horse', 'other')) DEFAULT 'dog',
  breed TEXT,
  animal_type TEXT CHECK (animal_type IN ('service', 'therapy', 'emotional_support', 'companion')) DEFAULT 'service',
  certification_status TEXT,
  trainer_name TEXT,
  notes TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.therapy_animals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own animals" ON public.therapy_animals FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Animals viewable by all" ON public.therapy_animals FOR SELECT USING (true);

CREATE INDEX IF NOT EXISTS idx_animals_owner ON public.therapy_animals(owner_id);

-- ── Estate Planning ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.estate_documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_type TEXT CHECK (document_type IN ('will', 'advance_directive', 'power_of_attorney', 'trust', 'guardianship', 'other')),
  title TEXT NOT NULL,
  content TEXT,
  file_url TEXT,
  is_notarized BOOLEAN DEFAULT false,
  witnesses TEXT[] DEFAULT '{}',
  valid_from DATE,
  valid_until DATE,
  status TEXT CHECK (status IN ('draft', 'active', 'revoked', 'expired')) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.estate_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own estate docs" ON public.estate_documents FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_estate_user ON public.estate_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_estate_type ON public.estate_documents(document_type);

-- ── Gov Statistics (aggregate, no user data) ───────────────

CREATE TABLE IF NOT EXISTS public.platform_statistics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_name TEXT NOT NULL,
  metric_value BIGINT NOT NULL,
  dimension TEXT,
  region TEXT,
  period TEXT,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.platform_statistics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Stats viewable by all" ON public.platform_statistics FOR SELECT USING (true);

CREATE INDEX IF NOT EXISTS idx_stats_metric ON public.platform_statistics(metric_name);
CREATE INDEX IF NOT EXISTS idx_stats_period ON public.platform_statistics(period);
