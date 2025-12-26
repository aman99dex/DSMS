// ============================================
// Supabase Client Configuration
// ============================================

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types';

// Environment variables (set these in your .env file)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Create typed Supabase client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// ============================================
// Mock Data (for development without Supabase)
// ============================================

import type { Drone, NoFlyZone } from '@/types';

export const mockDrones: Drone[] = [
    {
        id: 'drone-001',
        name: 'Phantom Alpha',
        model: 'DJI Mavic 3 Enterprise',
        status: 'FLYING',
        batteryPercent: 78,
        signalStrength: 95,
        currentPosition: [-122.4194, 37.7749],
        maxRange: 15000, // 15km
        maxSpeed: 21, // m/s
        owner_id: 'user-001',
        last_seen: new Date().toISOString(),
    },
    {
        id: 'drone-002',
        name: 'Spectre Beta',
        model: 'Autel EVO II Pro',
        status: 'IDLE',
        batteryPercent: 100,
        signalStrength: 100,
        currentPosition: [-122.4084, 37.7849],
        maxRange: 12000,
        maxSpeed: 18,
        owner_id: 'user-001',
        last_seen: new Date().toISOString(),
    },
    {
        id: 'drone-003',
        name: 'Ghost Gamma',
        model: 'Skydio 2+',
        status: 'CHARGING',
        batteryPercent: 15,
        signalStrength: 0,
        maxRange: 6000,
        maxSpeed: 15,
        owner_id: 'user-001',
        last_seen: new Date().toISOString(),
    },
    {
        id: 'drone-004',
        name: 'Wraith Delta',
        model: 'DJI Matrice 300',
        status: 'ERROR',
        batteryPercent: 42,
        signalStrength: 12,
        maxRange: 20000,
        maxSpeed: 23,
        owner_id: 'user-001',
        last_seen: new Date(Date.now() - 3600000).toISOString(),
    },
];

export const mockNFZZones: NoFlyZone[] = [
    {
        id: 'nfz-001',
        name: 'SFO International Airport',
        type: 'AIRPORT',
        geometry: {
            type: 'Feature',
            properties: {},
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [-122.4000, 37.6100],
                    [-122.3600, 37.6100],
                    [-122.3600, 37.6400],
                    [-122.4000, 37.6400],
                    [-122.4000, 37.6100],
                ]],
            },
        },
        altitude_ceiling: 400,
    },
    {
        id: 'nfz-002',
        name: 'Military Installation Zone',
        type: 'MILITARY',
        geometry: {
            type: 'Feature',
            properties: {},
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [-122.4500, 37.7500],
                    [-122.4400, 37.7500],
                    [-122.4400, 37.7600],
                    [-122.4500, 37.7600],
                    [-122.4500, 37.7500],
                ]],
            },
        },
    },
];
