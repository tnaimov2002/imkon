CREATE SCHEMA IF NOT EXISTS ar_navigation;

CREATE TABLE IF NOT EXISTS ar_navigation.buildings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name JSONB NOT NULL,
  address TEXT,
  building_type TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  floor_count INT DEFAULT 1,
  a11y_score DECIMAL(2,1),
  accessibility_features TEXT[],
  has_indoor_nav BOOLEAN DEFAULT FALSE,
  floor_plans JSONB,
  operating_hours JSONB,
  contact_info JSONB,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ar_navigation.waypoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id UUID REFERENCES ar_navigation.buildings(id),
  floor_number INT NOT NULL,
  name JSONB,
  waypoint_type TEXT,
  x_position DECIMAL(8,2),
  y_position DECIMAL(8,2),
  accessibility_info JSONB,
  is_accessible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ar_navigation.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id UUID REFERENCES ar_navigation.buildings(id),
  from_waypoint_id UUID REFERENCES ar_navigation.waypoints(id),
  to_waypoint_id UUID REFERENCES ar_navigation.waypoints(id),
  distance_meters DECIMAL(8,2),
  estimated_time_seconds INT,
  route_type TEXT,
  path_data JSONB,
  accessibility_notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ar_navigation.obstacle_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL,
  obstacle_type TEXT NOT NULL,
  description TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  building_id UUID REFERENCES ar_navigation.buildings(id),
  floor_number INT,
  photo_url TEXT,
  status TEXT DEFAULT 'active',
  upvotes INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS ar_navigation.navigation_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  from_location JSONB,
  to_location JSONB,
  navigation_mode TEXT,
  route_type TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  distance_meters DECIMAL(8,2),
  feedback_rating INT
);

ALTER TABLE ar_navigation.buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_navigation.waypoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_navigation.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_navigation.obstacle_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_navigation.navigation_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read buildings" ON ar_navigation.buildings FOR SELECT USING (is_active = true);
CREATE POLICY "Public read waypoints" ON ar_navigation.waypoints FOR SELECT USING (true);
CREATE POLICY "Public read routes" ON ar_navigation.routes FOR SELECT USING (is_active = true);
CREATE POLICY "Public read obstacles" ON ar_navigation.obstacle_reports FOR SELECT USING (status = 'active');
CREATE POLICY "Users report obstacles" ON ar_navigation.obstacle_reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Users own nav sessions" ON ar_navigation.navigation_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create nav sessions" ON ar_navigation.navigation_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_arn_buildings_type ON ar_navigation.buildings(building_type);
CREATE INDEX IF NOT EXISTS idx_arn_buildings_location ON ar_navigation.buildings(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_arn_waypoints_building ON ar_navigation.waypoints(building_id);
CREATE INDEX IF NOT EXISTS idx_arn_routes_building ON ar_navigation.routes(building_id);
CREATE INDEX IF NOT EXISTS idx_arn_obstacles_status ON ar_navigation.obstacle_reports(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_arn_obstacles_location ON ar_navigation.obstacle_reports(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_arn_sessions_user ON ar_navigation.navigation_sessions(user_id);
