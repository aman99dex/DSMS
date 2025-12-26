// ============================================
// useFlightPlanner Hook
// Connects draw events to flight path generation
// ============================================

import { useState, useCallback, useRef, useEffect } from 'react';
import type { Feature, Polygon, LineString } from 'geojson';
import type { FlightConfig, FlightPath, SurveyArea, ValidationResult } from '@/types';
import {
    generateFlightPath,
    calculateSurveyArea,
    calculateGridSpacing
} from '@/lib/FlightPathGenerator';
import { validatePath } from '@/lib/Validator';
import { mockNFZZones } from '@/lib/supabase';

interface UseFlightPlannerConfig {
    initialAltitude?: number;
    initialOverlap?: number;
    sensorFOV?: number;
    maxRange?: number;
}

interface UseFlightPlannerReturn {
    // State
    surveyArea: SurveyArea | null;
    flightPath: FlightPath | null;
    config: FlightConfig;
    validation: ValidationResult | null;
    isGenerating: boolean;

    // Actions
    setPolygon: (polygon: Feature<Polygon> | null) => void;
    setAltitude: (altitude: number) => void;
    setOverlap: (overlap: number) => void;
    regeneratePath: () => void;
    clearPath: () => void;

    // Computed
    gridSpacing: number;
}

const DEFAULT_CONFIG: FlightConfig = {
    altitude: 60,
    overlap: 0.7,
    sensorFOV: 84,
    maxRange: 15000,
};

export function useFlightPlanner(
    options: UseFlightPlannerConfig = {}
): UseFlightPlannerReturn {
    const [polygon, setPolygonState] = useState<Feature<Polygon> | null>(null);
    const [surveyArea, setSurveyArea] = useState<SurveyArea | null>(null);
    const [flightPath, setFlightPath] = useState<FlightPath | null>(null);
    const [validation, setValidation] = useState<ValidationResult | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const [config, setConfig] = useState<FlightConfig>({
        ...DEFAULT_CONFIG,
        altitude: options.initialAltitude ?? DEFAULT_CONFIG.altitude,
        overlap: options.initialOverlap ?? DEFAULT_CONFIG.overlap,
        sensorFOV: options.sensorFOV ?? DEFAULT_CONFIG.sensorFOV,
        maxRange: options.maxRange ?? DEFAULT_CONFIG.maxRange,
    });

    const generatePathRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Calculate grid spacing based on current config
    const gridSpacing = calculateGridSpacing(config);

    // Generate flight path when polygon or config changes
    const generatePath = useCallback(() => {
        if (!polygon) {
            setFlightPath(null);
            setValidation(null);
            return;
        }

        setIsGenerating(true);

        // Debounce path generation for smoother slider interaction
        if (generatePathRef.current) {
            clearTimeout(generatePathRef.current);
        }

        generatePathRef.current = setTimeout(() => {
            try {
                // Calculate survey area
                const area = calculateSurveyArea(polygon);
                setSurveyArea(area);

                // Generate flight path
                const path = generateFlightPath(polygon, config);
                setFlightPath(path);

                // Validate path
                const validationResult = validatePath(
                    path.path,
                    mockNFZZones,
                    config.maxRange ?? DEFAULT_CONFIG.maxRange
                );
                setValidation(validationResult);
            } catch (error) {
                console.error('Error generating flight path:', error);
                setFlightPath(null);
                setValidation(null);
            } finally {
                setIsGenerating(false);
            }
        }, 100);
    }, [polygon, config]);

    // Auto-regenerate when polygon or config changes
    useEffect(() => {
        generatePath();
        return () => {
            if (generatePathRef.current) {
                clearTimeout(generatePathRef.current);
            }
        };
    }, [generatePath]);

    const setPolygon = useCallback((newPolygon: Feature<Polygon> | null) => {
        setPolygonState(newPolygon);
        if (!newPolygon) {
            setSurveyArea(null);
            setFlightPath(null);
            setValidation(null);
        }
    }, []);

    const setAltitude = useCallback((altitude: number) => {
        setConfig((prev) => ({
            ...prev,
            altitude: Math.min(120, Math.max(20, altitude)),
        }));
    }, []);

    const setOverlap = useCallback((overlap: number) => {
        setConfig((prev) => ({
            ...prev,
            overlap: Math.min(0.9, Math.max(0.6, overlap)),
        }));
    }, []);

    const clearPath = useCallback(() => {
        setPolygonState(null);
        setSurveyArea(null);
        setFlightPath(null);
        setValidation(null);
    }, []);

    return {
        surveyArea,
        flightPath,
        config,
        validation,
        isGenerating,
        setPolygon,
        setAltitude,
        setOverlap,
        regeneratePath: generatePath,
        clearPath,
        gridSpacing,
    };
}
