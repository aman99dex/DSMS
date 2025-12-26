// ============================================
// useDrones Hook
// Realtime drone fleet data
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { mockDrones } from '@/lib/supabase';
import type { Drone, DroneStatus } from '@/types';

interface UseDronesReturn {
    drones: Drone[];
    loading: boolean;
    error: string | null;
    refreshDrones: () => void;
    getDroneById: (id: string) => Drone | undefined;
    getActiveDrone: () => Drone | undefined;
}

export function useDrones(): UseDronesReturn {
    const [drones, setDrones] = useState<Drone[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDrones = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Simulate network delay
            await new Promise((resolve) => setTimeout(resolve, 500));

            // Use mock data (replace with Supabase query in production)
            setDrones(mockDrones);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch drones');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDrones();

        // Simulate realtime updates
        const interval = setInterval(() => {
            setDrones((prev) =>
                prev.map((drone) => {
                    // Randomly update battery and signal for flying drones
                    if (drone.status === 'FLYING') {
                        return {
                            ...drone,
                            batteryPercent: Math.max(0, drone.batteryPercent - Math.random() * 0.5),
                            signalStrength: Math.min(100, Math.max(60, drone.signalStrength + (Math.random() - 0.5) * 5)),
                            last_seen: new Date().toISOString(),
                        };
                    }
                    // Charging drones gain battery
                    if (drone.status === 'CHARGING') {
                        const newBattery = Math.min(100, drone.batteryPercent + Math.random() * 2);
                        return {
                            ...drone,
                            batteryPercent: newBattery,
                            status: newBattery >= 100 ? 'IDLE' : 'CHARGING' as DroneStatus,
                            last_seen: new Date().toISOString(),
                        };
                    }
                    return drone;
                })
            );
        }, 3000);

        return () => clearInterval(interval);
    }, [fetchDrones]);

    const getDroneById = useCallback(
        (id: string) => drones.find((d) => d.id === id),
        [drones]
    );

    const getActiveDrone = useCallback(
        () => drones.find((d) => d.status === 'FLYING' || d.status === 'IDLE'),
        [drones]
    );

    return {
        drones,
        loading,
        error,
        refreshDrones: fetchDrones,
        getDroneById,
        getActiveDrone,
    };
}
