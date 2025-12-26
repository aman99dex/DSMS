// ============================================
// useSimulation Hook - The "Digital Twin"
// Drone animation along flight path
// ============================================

import { useState, useCallback, useRef, useEffect } from 'react';
import type { Feature, LineString, Position } from 'geojson';
import {
    interpolateAlongPath,
    calculateBearing,
    lerpPosition
} from '@/lib/FlightPathGenerator';
import type { SimulationState } from '@/types';
import * as turf from '@turf/turf';

interface UseSimulationConfig {
    speed?: number; // meters per second
    updateInterval?: number; // milliseconds
}

interface UseSimulationReturn {
    // State
    state: SimulationState;
    trailCoordinates: Position[];

    // Actions
    start: (path: Feature<LineString>) => void;
    pause: () => void;
    resume: () => void;
    stop: () => void;
    setSpeed: (speed: number) => void;
}

const INITIAL_STATE: SimulationState = {
    isRunning: false,
    isPaused: false,
    currentIndex: 0,
    progress: 0,
    currentPosition: [0, 0],
    currentBearing: 0,
    elapsedTime: 0,
    speed: 15,
};

export function useSimulation(
    config: UseSimulationConfig = {}
): UseSimulationReturn {
    const { speed: initialSpeed = 15, updateInterval = 50 } = config;

    const [state, setState] = useState<SimulationState>({
        ...INITIAL_STATE,
        speed: initialSpeed,
    });
    const [trailCoordinates, setTrailCoordinates] = useState<Position[]>([]);

    const pathRef = useRef<Feature<LineString> | null>(null);
    const pathLengthRef = useRef<number>(0);
    const animationRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);
    const lastPositionRef = useRef<Position>([0, 0]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, []);

    const animate = useCallback((timestamp: number) => {
        if (!pathRef.current || pathLengthRef.current === 0) return;

        const deltaTime = lastTimeRef.current ? (timestamp - lastTimeRef.current) / 1000 : 0;
        lastTimeRef.current = timestamp;

        setState((prev) => {
            if (!prev.isRunning || prev.isPaused) return prev;

            // Calculate distance traveled in this frame
            const distanceTraveled = prev.speed * deltaTime;
            const progressDelta = distanceTraveled / pathLengthRef.current;
            const newProgress = Math.min(1, prev.progress + progressDelta);

            // Get new position
            const targetPosition = interpolateAlongPath(pathRef.current!, newProgress);

            // LERP for smooth movement
            const smoothPosition = lerpPosition(
                lastPositionRef.current,
                targetPosition,
                0.3
            );
            lastPositionRef.current = smoothPosition;

            // Calculate bearing
            const bearing = calculateBearing(prev.currentPosition, smoothPosition);

            // Update trail
            setTrailCoordinates((trail) => {
                const newTrail = [...trail, smoothPosition];
                // Limit trail length for performance
                return newTrail.slice(-500);
            });

            // Check if simulation complete
            if (newProgress >= 1) {
                return {
                    ...prev,
                    isRunning: false,
                    progress: 1,
                    currentPosition: targetPosition,
                    currentBearing: bearing,
                    elapsedTime: prev.elapsedTime + deltaTime,
                };
            }

            return {
                ...prev,
                progress: newProgress,
                currentPosition: smoothPosition,
                currentBearing: bearing,
                elapsedTime: prev.elapsedTime + deltaTime,
            };
        });

        // Continue animation loop
        setState((currentState) => {
            if (currentState.isRunning && !currentState.isPaused && currentState.progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            }
            return currentState;
        });
    }, []);

    const start = useCallback((path: Feature<LineString>) => {
        // Stop any existing animation
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
        }

        pathRef.current = path;
        pathLengthRef.current = turf.length(path, { units: 'meters' });

        const startPosition = path.geometry.coordinates[0];
        lastPositionRef.current = startPosition;
        lastTimeRef.current = 0;

        // Reset state
        setState((prev) => ({
            ...prev,
            isRunning: true,
            isPaused: false,
            currentIndex: 0,
            progress: 0,
            currentPosition: startPosition,
            currentBearing: 0,
            elapsedTime: 0,
        }));

        setTrailCoordinates([startPosition]);

        // Start animation
        animationRef.current = requestAnimationFrame(animate);
    }, [animate]);

    const pause = useCallback(() => {
        setState((prev) => ({ ...prev, isPaused: true }));
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }
    }, []);

    const resume = useCallback(() => {
        setState((prev) => ({ ...prev, isPaused: false }));
        lastTimeRef.current = 0;
        animationRef.current = requestAnimationFrame(animate);
    }, [animate]);

    const stop = useCallback(() => {
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }
        pathRef.current = null;
        pathLengthRef.current = 0;

        setState({
            ...INITIAL_STATE,
            speed: state.speed,
        });
        setTrailCoordinates([]);
    }, [state.speed]);

    const setSpeed = useCallback((newSpeed: number) => {
        setState((prev) => ({
            ...prev,
            speed: Math.min(30, Math.max(5, newSpeed)),
        }));
    }, []);

    return {
        state,
        trailCoordinates,
        start,
        pause,
        resume,
        stop,
        setSpeed,
    };
}
