-- ═══════════════════════════════════════════════════
-- IMKON Madaniyat va San'at — Database Schema
-- Phase G Migration
-- ═══════════════════════════════════════════════════

CREATE SCHEMA IF NOT EXISTS culture;

-- ── Cultural Events ──────────────────────────────
CREATE TABLE IF NOT EXISTS culture.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL,
  description JSONB,
  event_type TEXT,
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  location TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  venue_name TEXT,
  is_free BOOLEAN DEFAULT TRUE,
  ticket_price_uzs BIGINT,
  ticket_url TEXT,
  accessibility_features TEXT[],
  has_sign_language BOOLEAN DEFAULT FALSE,
  has_audio_description BOOLEAN DEFAULT FALSE,
  has_braille_program BOOLEAN DEFAULT FALSE,
  has_wheelchair_access BOOLEAN DEFAULT TRUE,
  has_quiet_room BOOLEAN DEFAULT FALSE,
  has_loop_system BOOLEAN DEFAULT FALSE,
  organizer TEXT,
  contact_info JSONB,
  images JSONB,
  max_capacity INT,
  registered_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Virtual Museums/Tours ────────────────────────
CREATE TABLE IF NOT EXISTS culture.virtual_tours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  museum_name JSONB NOT NULL,
  location TEXT,
  description JSONB,
  tour_url TEXT,
  thumbnail_url TEXT,
  duration_minutes INT,
  features TEXT[],
  languages TEXT[],
  has_3d_tour BOOLEAN DEFAULT FALSE,
  has_audio_guide BOOLEAN DEFAULT FALSE,
  has_braille_catalog BOOLEAN DEFAULT FALSE,
  artifact_count INT DEFAULT 0,
  tour_count INT DEFAULT 1,
  rating NUMERIC(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Artworks ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS culture.artworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title JSONB NOT NULL,
  artist_id UUID,
  medium TEXT,
  category TEXT,
  description JSONB,
  year_created INT,
  dimensions TEXT,
  image_url TEXT,
  thumbnail_url TEXT,
  price_uzs BIGINT,
  is_for_sale BOOLEAN DEFAULT FALSE,
  exhibition_history JSONB,
  accessibility_features JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Artists ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS culture.artists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  full_name TEXT NOT NULL,
  photo_url TEXT,
  art_form TEXT,
  disability_type TEXT,
  bio JSONB,
  website_url TEXT,
  social_links JSONB,
  artwork_count INT DEFAULT 0,
  award_count INT DEFAULT 0,
  exhibition_count INT DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Films (Accessible) ──────────────────────────
CREATE TABLE IF NOT EXISTS culture.films (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title JSONB NOT NULL,
  director TEXT,
  year INT,
  genre TEXT,
  duration_minutes INT,
  description JSONB,
  poster_url TEXT,
  stream_url TEXT,
  rating NUMERIC(3,2),
  has_subtitles BOOLEAN DEFAULT TRUE,
  has_audio_description BOOLEAN DEFAULT FALSE,
  has_sign_language BOOLEAN DEFAULT FALSE,
  has_open_captions BOOLEAN DEFAULT FALSE,
  subtitle_languages TEXT[],
  content_warnings TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Workshops ────────────────────────────────────
CREATE TABLE IF NOT EXISTS culture.workshops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title JSONB NOT NULL,
  trainer_name TEXT,
  description JSONB,
  art_form TEXT,
  location TEXT,
  is_online BOOLEAN DEFAULT FALSE,
  schedule TEXT,
  time_slot TEXT,
  duration_minutes INT,
  max_participants INT,
  current_enrolled INT DEFAULT 0,
  is_free BOOLEAN DEFAULT TRUE,
  price_uzs BIGINT,
  suitable_disabilities TEXT[],
  adaptive_tools_provided BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Workshop Enrollments ─────────────────────────
CREATE TABLE IF NOT EXISTS culture.workshop_enrollments (
  workshop_id UUID REFERENCES culture.workshops(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'active',
  PRIMARY KEY (workshop_id, user_id)
);

-- ── Event Registrations ──────────────────────────
CREATE TABLE IF NOT EXISTS culture.event_registrations (
  event_id UUID REFERENCES culture.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  accessibility_needs TEXT[],
  PRIMARY KEY (event_id, user_id)
);

-- ══════════════════════════════════════════════════
-- RLS POLICIES
-- ══════════════════════════════════════════════════

ALTER TABLE culture.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.virtual_tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.films ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.workshop_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE culture.event_registrations ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Anyone can view events" ON culture.events FOR SELECT USING (true);
CREATE POLICY "Anyone can view tours" ON culture.virtual_tours FOR SELECT USING (true);
CREATE POLICY "Anyone can view artworks" ON culture.artworks FOR SELECT USING (true);
CREATE POLICY "Anyone can view artists" ON culture.artists FOR SELECT USING (true);
CREATE POLICY "Anyone can view films" ON culture.films FOR SELECT USING (true);
CREATE POLICY "Anyone can view workshops" ON culture.workshops FOR SELECT USING (true);

-- User-scoped
CREATE POLICY "Users view own enrollments" ON culture.workshop_enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users enroll in workshops" ON culture.workshop_enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users leave workshops" ON culture.workshop_enrollments FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users view own registrations" ON culture.event_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users register for events" ON culture.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users cancel registrations" ON culture.event_registrations FOR DELETE USING (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- INDEXES
-- ══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_culture_events_type ON culture.events(event_type);
CREATE INDEX IF NOT EXISTS idx_culture_events_date ON culture.events(start_at);
CREATE INDEX IF NOT EXISTS idx_culture_artworks_artist ON culture.artworks(artist_id);
CREATE INDEX IF NOT EXISTS idx_culture_artworks_category ON culture.artworks(category);
CREATE INDEX IF NOT EXISTS idx_culture_films_genre ON culture.films(genre);
CREATE INDEX IF NOT EXISTS idx_culture_films_year ON culture.films(year);
CREATE INDEX IF NOT EXISTS idx_culture_workshops_form ON culture.workshops(art_form);
CREATE INDEX IF NOT EXISTS idx_culture_enrollments_user ON culture.workshop_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_culture_registrations_user ON culture.event_registrations(user_id);
