// ============================================
// FlightPathGenerator - The "Brain"
// Core geospatial algorithms for survey path generation
// ============================================

import * as turf from '@turf/turf';
import type { Feature, Polygon, LineString, Position, FeatureCollection } from 'geojson';
import type { FlightConfig, FlightPath, SurveyArea } from '@/types';

// Default configuration
const DEFAULT_CONFIG: FlightConfig = {
    altitude: 60,      // 60m default altitude
    overlap: 0.7,      // 70% overlap
    sensorFOV: 84,     // DJI Mavic 3 horizontal FOV
    maxRange: 15000,   // 15km max range
};

/**
 * Calculate the principal axis (longest edge) bearing of a polygon
 * This determines the optimal flight direction for efficient coverage
 */
export function calculatePrincipalAxis(polygon: Feature<Polygon>): number {
    const coords = polygon.geometry.coordinates[0];
    let maxLength = 0;
    let principalBearing = 0;

    // Find the longest edge
    for (let i = 0; i < coords.length - 1; i++) {
        const p1 = coords[i];
        const p2 = coords[i + 1];
        const length = turf.distance(p1, p2, { units: 'meters' });

        if (length > maxLength) {
            maxLength = length;
            principalBearing = turf.bearing(p1, p2);
        }
    }

    return principalBearing;
}

/**
 * Calculate grid spacing based on altitude, FOV, and overlap
 * Formula: Spacing = Altitude × tan(FOV/2) × 2 × (1 - Overlap)
 */
export function calculateGridSpacing(config: FlightConfig): number {
    const fovRadians = (config.sensorFOV * Math.PI) / 180;
    const groundWidth = 2 * config.altitude * Math.tan(fovRadians / 2);
    const spacing = groundWidth * (1 - config.overlap);
    return Math.max(spacing, 5); // Minimum 5m spacing
}

/**
 * Rotate a polygon to align its principal axis with north (0°)
 */
export function rotatePolygon(
    polygon: Feature<Polygon>,
    angle: number
): Feature<Polygon> {
    const centroid = turf.centroid(polygon);
    return turf.transformRotate(polygon, -angle, {
        pivot: centroid.geometry.coordinates,
    }) as Feature<Polygon>;
}

/**
 * Generate survey grid lines over a polygon
 */
export function generateGridLines(
    polygon: Feature<Polygon>,
    spacing: number
): Feature<LineString>[] {
    const bbox = turf.bbox(polygon);
    const lines: Feature<LineString>[] = [];

    // Generate horizontal lines with the calculated spacing
    const minY = bbox[1];
    const maxY = bbox[3];
    const minX = bbox[0];
    const maxX = bbox[2];

    // Add padding to ensure full coverage
    const paddedMinX = minX - spacing;
    const paddedMaxX = maxX + spacing;

    let y = minY;
    while (y <= maxY) {
        const line = turf.lineString([
            [paddedMinX, y],
            [paddedMaxX, y],
        ]);

        // Clip line to polygon boundary
        const clipped = turf.lineIntersect(line, polygon);

        if (clipped.features.length >= 2) {
            // Sort intersection points by X coordinate
            const points = clipped.features
                .map((f) => f.geometry.coordinates as Position)
                .sort((a, b) => a[0] - b[0]);

            // Create line segments within polygon
            for (let i = 0; i < points.length - 1; i += 2) {
                if (i + 1 < points.length) {
                    lines.push(
                        turf.lineString([points[i], points[i + 1]])
                    );
                }
            }
        }

        y += spacing / 111320; // Convert meters to degrees (approximate)
    }

    return lines;
}

/**
 * Create a snake pattern path connecting all grid lines
 * Alternates direction for efficient coverage
 */
export function createSnakePath(
    lines: Feature<LineString>[],
    bearing: number
): Position[] {
    if (lines.length === 0) return [];

    const coordinates: Position[] = [];

    lines.forEach((line, index) => {
        const coords = line.geometry.coordinates;

        // Alternate direction for snake pattern
        if (index % 2 === 0) {
            coordinates.push(...coords);
        } else {
            coordinates.push(...[...coords].reverse());
        }
    });

    // Rotate coordinates back to original bearing
    if (bearing !== 0 && coordinates.length > 0) {
        const tempLine = turf.lineString(coordinates);
        const centroid = turf.centroid(tempLine);
        const rotated = turf.transformRotate(tempLine, bearing, {
            pivot: centroid.geometry.coordinates,
        }) as Feature<LineString>;
        return rotated.geometry.coordinates;
    }

    return coordinates;
}

/**
 * Main function: Generate a complete survey flight path
 */
export function generateFlightPath(
    polygon: Feature<Polygon>,
    config: Partial<FlightConfig> = {}
): FlightPath {
    const mergedConfig = { ...DEFAULT_CONFIG, ...config };

    // Step 1: Calculate the principal axis bearing
    const principalBearing = calculatePrincipalAxis(polygon);

    // Step 2: Rotate polygon to align with north
    const rotatedPolygon = rotatePolygon(polygon, principalBearing);

    // Step 3: Calculate grid spacing based on altitude and overlap
    const gridSpacing = calculateGridSpacing(mergedConfig);

    // Step 4: Generate grid lines
    const gridLines = generateGridLines(rotatedPolygon, gridSpacing);

    // Step 5: Create snake pattern path
    const pathCoordinates = createSnakePath(gridLines, principalBearing);

    // Step 6: Create the final path feature
    const path = turf.lineString(
        pathCoordinates.length > 1 ? pathCoordinates : [[0, 0], [0, 0]]
    );

    // Step 7: Calculate path metrics
    const totalDistance = pathCoordinates.length > 1
        ? turf.length(path, { units: 'meters' })
        : 0;

    // Estimate time at average speed of 10 m/s
    const averageSpeed = 10;
    const estimatedTime = totalDistance / averageSpeed;

    return {
        path,
        totalDistance,
        estimatedTime,
        waypointCount: pathCoordinates.length,
        gridSpacing,
    };
}

/**
 * Calculate survey area details
 */
export function calculateSurveyArea(polygon: Feature<Polygon>): SurveyArea {
    const areaSqM = turf.area(polygon);
    const bbox = turf.bbox(polygon);

    return {
        polygon,
        areaSqM,
        bounds: bbox as [number, number, number, number],
    };
}

/**
 * Interpolate position along a path
 * Returns position at the given progress (0-1)
 */
export function interpolateAlongPath(
    path: Feature<LineString>,
    progress: number
): Position {
    const length = turf.length(path, { units: 'meters' });
    const distance = length * Math.min(Math.max(progress, 0), 1);
    const point = turf.along(path, distance, { units: 'meters' });
    return point.geometry.coordinates;
}

/**
 * Calculate bearing between two positions
 */
export function calculateBearing(from: Position, to: Position): number {
    return turf.bearing(from, to);
}

/**
 * LERP (Linear Interpolation) between two positions
 */
export function lerpPosition(
    from: Position,
    to: Position,
    t: number
): Position {
    const clampedT = Math.min(Math.max(t, 0), 1);
    return [
        from[0] + (to[0] - from[0]) * clampedT,
        from[1] + (to[1] - from[1]) * clampedT,
    ];
}

/**
 * Convert GeoJSON to Mapbox source data
 */
export function toMapboxSource(
    feature: Feature | FeatureCollection
): GeoJSON.GeoJSON {
    if (feature.type === 'FeatureCollection') {
        return feature;
    }
    return {
        type: 'FeatureCollection',
        features: [feature],
    };
}
