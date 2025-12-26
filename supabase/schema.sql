-- ============================================
-- DSMS Database Schema
-- PostgreSQL + PostGIS
-- ============================================

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================
-- Drones Table
-- ============================================
CREATE TABLE drones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'IDLE' CHECK (status IN ('IDLE', 'FLYING', 'RETURNING', 'CHARGING', 'ERROR', 'OFFLINE')),
  battery_percent NUMERIC(5,2) NOT NULL DEFAULT 100 CHECK (battery_percent >= 0 AND battery_percent <= 100),
  signal_strength INTEGER NOT NULL DEFAULT 100 CHECK (signal_strength >= 0 AND signal_strength <= 100),
  current_position GEOMETRY(POINT, 4326),
  max_range INTEGER NOT NULL DEFAULT 10000, -- meters
  max_speed NUMERIC(5,2) NOT NULL DEFAULT 15, -- m/s
  last_seen TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  
  CONSTRAINT valid_drone_name CHECK (char_length(name) >= 1)
);

-- Indexes for drones
CREATE INDEX idx_drones_owner ON drones(owner_id);
CREATE INDEX idx_drones_status ON drones(status);
CREATE INDEX idx_drones_position ON drones USING GIST(current_position);

-- RLS for drones
ALTER TABLE drones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own drones" ON drones
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert their own drones" ON drones
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own drones" ON drones
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own drones" ON drones
  FOR DELETE USING (auth.uid() = owner_id);

-- ============================================
-- Missions Table
-- ============================================
CREATE TABLE missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  path GEOMETRY(LINESTRING, 4326),
  survey_area GEOMETRY(POLYGON, 4326),
  altitude_m NUMERIC(5,1) NOT NULL CHECK (altitude_m >= 20 AND altitude_m <= 120),
  overlap_percent NUMERIC(3,0) NOT NULL DEFAULT 70 CHECK (overlap_percent >= 60 AND overlap_percent <= 90),
  grid_spacing_m NUMERIC(6,2),
  total_distance_m NUMERIC(10,2),
  estimated_time_s INTEGER,
  waypoint_count INTEGER,
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'ABORTED', 'FAILED')),
  drone_id UUID REFERENCES drones(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  CONSTRAINT valid_mission_name CHECK (char_length(name) >= 1)
);

-- Indexes for missions
CREATE INDEX idx_missions_owner ON missions(owner_id);
CREATE INDEX idx_missions_status ON missions(status);
CREATE INDEX idx_missions_drone ON missions(drone_id);
CREATE INDEX idx_missions_path ON missions USING GIST(path);
CREATE INDEX idx_missions_area ON missions USING GIST(survey_area);

-- RLS for missions (strict segregation by owner_id)
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_only_select" ON missions
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "owner_only_insert" ON missions
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "owner_only_update" ON missions
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "owner_only_delete" ON missions
  FOR DELETE USING (auth.uid() = owner_id);

-- ============================================
-- No-Fly Zones Table
-- ============================================
CREATE TABLE nfz_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('AIRPORT', 'MILITARY', 'RESTRICTED', 'TEMPORARY')),
  geometry GEOMETRY(POLYGON, 4326) NOT NULL,
  altitude_floor_m NUMERIC(6,1),
  altitude_ceiling_m NUMERIC(6,1),
  is_active BOOLEAN DEFAULT true,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for NFZ zones
CREATE INDEX idx_nfz_geometry ON nfz_zones USING GIST(geometry);
CREATE INDEX idx_nfz_active ON nfz_zones(is_active);
CREATE INDEX idx_nfz_type ON nfz_zones(type);

-- NFZ zones are public read, admin write
ALTER TABLE nfz_zones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active NFZ zones" ON nfz_zones
  FOR SELECT USING (is_active = true);

-- ============================================
-- Flight Logs Table
-- ============================================
CREATE TABLE flight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID REFERENCES missions(id) NOT NULL,
  drone_id UUID REFERENCES drones(id) NOT NULL,
  position GEOMETRY(POINT, 4326) NOT NULL,
  altitude_m NUMERIC(6,1) NOT NULL,
  speed_ms NUMERIC(5,2),
  bearing NUMERIC(5,2),
  battery_percent NUMERIC(5,2),
  signal_strength INTEGER,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for flight logs
CREATE INDEX idx_flight_logs_mission ON flight_logs(mission_id);
CREATE INDEX idx_flight_logs_drone ON flight_logs(drone_id);
CREATE INDEX idx_flight_logs_time ON flight_logs(recorded_at DESC);
CREATE INDEX idx_flight_logs_position ON flight_logs USING GIST(position);

-- RLS for flight logs (inherit from mission ownership)
ALTER TABLE flight_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view logs for their missions" ON flight_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM missions 
      WHERE missions.id = flight_logs.mission_id 
      AND missions.owner_id = auth.uid()
    )
  );

-- ============================================
-- Functions
-- ============================================

-- Function to check if a path intersects any active NFZ
CREATE OR REPLACE FUNCTION check_path_nfz_intersection(flight_path GEOMETRY)
RETURNS TABLE(zone_id UUID, zone_name TEXT, zone_type TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    nfz.id,
    nfz.name,
    nfz.type
  FROM nfz_zones nfz
  WHERE nfz.is_active = true
    AND ST_Intersects(flight_path, nfz.geometry);
END;
$$ LANGUAGE plpgsql;

-- Function to calculate path length in meters
CREATE OR REPLACE FUNCTION calc_path_length_m(flight_path GEOMETRY)
RETURNS NUMERIC AS $$
BEGIN
  RETURN ST_Length(flight_path::geography);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Realtime Subscriptions
-- ============================================

-- Enable realtime for drones table
ALTER PUBLICATION supabase_realtime ADD TABLE drones;

-- Enable realtime for missions table  
ALTER PUBLICATION supabase_realtime ADD TABLE missions;
