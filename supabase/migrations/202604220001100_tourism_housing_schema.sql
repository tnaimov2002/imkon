-- ═══════════════════════════════════════════════════
-- IMKON Sayohat + Uy-Joy — Database Schema
-- Phase I + J Migration
-- ═══════════════════════════════════════════════════

-- ── TOURISM SCHEMA ───────────────────────────────
CREATE SCHEMA IF NOT EXISTS tourism;

CREATE TABLE IF NOT EXISTS tourism.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL, name JSONB NOT NULL, description JSONB,
  category TEXT, location TEXT, latitude NUMERIC(10,7), longitude NUMERIC(10,7),
  accessibility_features TEXT[], images JSONB, rating NUMERIC(3,2),
  review_count INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tourism.hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name JSONB NOT NULL, location TEXT, stars INT, price_per_night BIGINT,
  accessible_rooms INT DEFAULT 0, accessibility_features TEXT[],
  latitude NUMERIC(10,7), longitude NUMERIC(10,7), images JSONB,
  rating NUMERIC(3,2), review_count INT DEFAULT 0, contact_info JSONB,
  booking_url TEXT, created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tourism.transport (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name JSONB NOT NULL, transport_type TEXT, description JSONB,
  route TEXT, accessibility_features TEXT[], price_uzs BIGINT,
  schedule JSONB, contact_info JSONB, available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tourism.travel_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title JSONB NOT NULL, location TEXT, description JSONB,
  content JSONB, page_count INT, download_url TEXT,
  topics TEXT[], images JSONB, created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tourism.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL, hotel_id UUID REFERENCES tourism.hotels(id),
  check_in DATE, check_out DATE, guests INT DEFAULT 1,
  accessibility_needs TEXT[], status TEXT DEFAULT 'pending',
  total_uzs BIGINT, created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tourism.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tourism.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE tourism.transport ENABLE ROW LEVEL SECURITY;
ALTER TABLE tourism.travel_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE tourism.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view destinations" ON tourism.destinations FOR SELECT USING (true);
CREATE POLICY "Anyone can view hotels" ON tourism.hotels FOR SELECT USING (true);
CREATE POLICY "Anyone can view transport" ON tourism.transport FOR SELECT USING (true);
CREATE POLICY "Anyone can view guides" ON tourism.travel_guides FOR SELECT USING (true);
CREATE POLICY "Users view own bookings" ON tourism.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create bookings" ON tourism.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_tr_dest_cat ON tourism.destinations(category);
CREATE INDEX IF NOT EXISTS idx_tr_hotels_loc ON tourism.hotels(location);
CREATE INDEX IF NOT EXISTS idx_tr_hotels_stars ON tourism.hotels(stars);
CREATE INDEX IF NOT EXISTS idx_tr_transport_type ON tourism.transport(transport_type);
CREATE INDEX IF NOT EXISTS idx_tr_bookings_user ON tourism.bookings(user_id);

-- ── HOUSING SCHEMA ───────────────────────────────
CREATE SCHEMA IF NOT EXISTS housing;

CREATE TABLE IF NOT EXISTS housing.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL, title JSONB NOT NULL, description JSONB,
  property_type TEXT, listing_type TEXT, -- rent or sale
  location TEXT, latitude NUMERIC(10,7), longitude NUMERIC(10,7),
  rooms INT, area_sqm NUMERIC(8,2), floor TEXT,
  price_uzs BIGINT, price_type TEXT, -- monthly or total
  accessibility_features TEXT[],
  has_elevator BOOLEAN DEFAULT FALSE, has_ramp BOOLEAN DEFAULT FALSE,
  has_wide_doors BOOLEAN DEFAULT FALSE, has_accessible_bathroom BOOLEAN DEFAULT FALSE,
  has_parking BOOLEAN DEFAULT FALSE,
  images JSONB, contact_phone TEXT, contact_name TEXT,
  rating NUMERIC(3,2), review_count INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE, available BOOLEAN DEFAULT TRUE,
  owner_id UUID, created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS housing.adaptation_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title JSONB NOT NULL, description JSONB,
  service_type TEXT, price_from BIGINT, duration_days TEXT,
  provider_name TEXT, provider_phone TEXT,
  warranty_months INT, subsidy_eligible BOOLEAN DEFAULT FALSE,
  images JSONB, rating NUMERIC(3,2), review_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS housing.favorites (
  user_id UUID NOT NULL,
  property_id UUID REFERENCES housing.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, property_id)
);

CREATE TABLE IF NOT EXISTS housing.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  property_id UUID REFERENCES housing.properties(id),
  service_id UUID REFERENCES housing.adaptation_services(id),
  message TEXT, status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE housing.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing.adaptation_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view properties" ON housing.properties FOR SELECT USING (true);
CREATE POLICY "Anyone can view services" ON housing.adaptation_services FOR SELECT USING (true);
CREATE POLICY "Users view own favorites" ON housing.favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users add favorites" ON housing.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove favorites" ON housing.favorites FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users view own inquiries" ON housing.inquiries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create inquiries" ON housing.inquiries FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_hs_properties_type ON housing.properties(listing_type);
CREATE INDEX IF NOT EXISTS idx_hs_properties_loc ON housing.properties(location);
CREATE INDEX IF NOT EXISTS idx_hs_properties_price ON housing.properties(price_uzs);
CREATE INDEX IF NOT EXISTS idx_hs_services_type ON housing.adaptation_services(service_type);
CREATE INDEX IF NOT EXISTS idx_hs_favorites_user ON housing.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_hs_inquiries_user ON housing.inquiries(user_id);
