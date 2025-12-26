// ============================================
// DSMS Type Definitions
// ============================================

import type { Feature, Polygon, LineString, Position } from 'geojson';

// ============================================
// Flight Planning Types
// ============================================

export interface FlightConfig {
    /** Flight altitude in meters (20-120m) */
    altitude: number;
    /** Image overlap ratio (0.6-0.9) */
    overlap: number;
    /** Camera field of view in degrees */
    sensorFOV: number;
    /** Maximum drone range in meters */
    maxRange?: number;
}

export interface FlightPath {
    /** The generated survey path as a LineString */
    path: Feature<LineString>;
    /** Total path length in meters */
    totalDistance: number;
    /** Estimated flight time in seconds */
    estimatedTime: number;
    /** Number of waypoints */
    waypointCount: number;
    /** Grid spacing in meters */
    gridSpacing: number;
}

export interface SurveyArea {
    /** The drawn polygon defining survey boundaries */
    polygon: Feature<Polygon>;
    /** Area in square meters */
    areaSqM: number;
    /** Bounding box coordinates */
    bounds: [number, number, number, number];
}

// ============================================
// Drone & Fleet Types
// ============================================

export type DroneStatus = 'IDLE' | 'FLYING' | 'RETURNING' | 'CHARGING' | 'ERROR' | 'OFFLINE';

export interface Drone {
    id: string;
    name: string;
    model: string;
    status: DroneStatus;
    batteryPercent: number;
    signalStrength: number; // 0-100
    currentPosition?: Position;
    maxRange: number; // meters
    maxSpeed: number; // m/s
    owner_id: string;
    last_seen: string;
}

// ============================================
// Mission Types
// ============================================

export type MissionStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'ABORTED' | 'FAILED';

export interface Mission {
    id: string;
    owner_id: string;
    name: string;
    path: Feature<LineString>;
    altitude_m: number;
    status: MissionStatus;
    drone_id?: string;
    created_at: string;
    started_at?: string;
    completed_at?: string;
}

// ============================================
// Safety Types
// ============================================

export interface NoFlyZone {
    id: string;
    name: string;
    geometry: Feature<Polygon>;
    type: 'AIRPORT' | 'MILITARY' | 'RESTRICTED' | 'TEMPORARY';
    altitude_floor?: number;
    altitude_ceiling?: number;
}

export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
}

export interface ValidationError {
    code: 'NFZ_INTERSECTION' | 'RANGE_EXCEEDED' | 'ALTITUDE_VIOLATION' | 'BATTERY_INSUFFICIENT';
    message: string;
    details?: Record<string, unknown>;
}

export interface ValidationWarning {
    code: 'LOW_BATTERY' | 'WEATHER_ADVISORY' | 'NEAR_NFZ';
    message: string;
    details?: Record<string, unknown>;
}

// ============================================
// Simulation Types
// ============================================

export interface SimulationState {
    isRunning: boolean;
    isPaused: boolean;
    currentIndex: number;
    progress: number; // 0-1
    currentPosition: Position;
    currentBearing: number;
    elapsedTime: number;
    speed: number; // m/s
}

// ============================================
// UI Types
// ============================================

export interface MapViewState {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
}

// ============================================
// Database Types (Supabase)
// ============================================

export interface Database {
    public: {
        Tables: {
            drones: {
                Row: Drone;
                Insert: Omit<Drone, 'id' | 'last_seen'>;
                Update: Partial<Omit<Drone, 'id'>>;
            };
            missions: {
                Row: Mission;
                Insert: Omit<Mission, 'id' | 'created_at'>;
                Update: Partial<Omit<Mission, 'id' | 'owner_id' | 'created_at'>>;
            };
            nfz_zones: {
                Row: NoFlyZone;
                Insert: Omit<NoFlyZone, 'id'>;
                Update: Partial<Omit<NoFlyZone, 'id'>>;
            };
        };
    };
}
