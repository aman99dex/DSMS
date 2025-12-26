// ============================================
// Validator - The "Shield"
// Safety validation for flight paths
// ============================================

import * as turf from '@turf/turf';
import type { Feature, LineString, Polygon } from 'geojson';
import type { ValidationResult, ValidationError, ValidationWarning, NoFlyZone } from '@/types';

/**
 * Check if a flight path intersects any No-Fly Zones
 */
export function checkNFZIntersection(
    path: Feature<LineString>,
    nfzZones: NoFlyZone[]
): { intersects: boolean; violatedZones: NoFlyZone[] } {
    const violatedZones: NoFlyZone[] = [];

    for (const zone of nfzZones) {
        const intersection = turf.lineIntersect(path, zone.geometry);

        if (intersection.features.length > 0) {
            violatedZones.push(zone);
        }

        // Also check if path is completely within NFZ
        const pathPoints = path.geometry.coordinates;
        for (const point of pathPoints) {
            if (turf.booleanPointInPolygon(point, zone.geometry)) {
                if (!violatedZones.includes(zone)) {
                    violatedZones.push(zone);
                }
                break;
            }
        }
    }

    return {
        intersects: violatedZones.length > 0,
        violatedZones,
    };
}

/**
 * Check if path length exceeds drone's maximum range
 */
export function checkRangeLimit(
    path: Feature<LineString>,
    maxRange: number
): { exceeds: boolean; pathLength: number; overage: number } {
    const pathLength = turf.length(path, { units: 'meters' });
    const exceeds = pathLength > maxRange;

    return {
        exceeds,
        pathLength,
        overage: exceeds ? pathLength - maxRange : 0,
    };
}

/**
 * Check if drone has sufficient battery for the mission
 * Assumes 1% battery per 150m at standard conditions
 */
export function checkBatteryCapacity(
    path: Feature<LineString>,
    currentBattery: number,
    reservePercent: number = 20
): { sufficient: boolean; requiredBattery: number; shortfall: number } {
    const pathLength = turf.length(path, { units: 'meters' });
    const batteryPerMeter = 1 / 150; // 1% per 150m
    const requiredBattery = pathLength * batteryPerMeter + reservePercent;
    const sufficient = currentBattery >= requiredBattery;

    return {
        sufficient,
        requiredBattery: Math.ceil(requiredBattery),
        shortfall: sufficient ? 0 : Math.ceil(requiredBattery - currentBattery),
    };
}

/**
 * Validate a complete mission path
 */
export function validatePath(
    path: Feature<LineString>,
    nfzZones: NoFlyZone[],
    maxRange: number,
    currentBattery?: number
): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Check 1: No-Fly Zone intersections
    const nfzCheck = checkNFZIntersection(path, nfzZones);
    if (nfzCheck.intersects) {
        errors.push({
            code: 'NFZ_INTERSECTION',
            message: `Flight path intersects ${nfzCheck.violatedZones.length} restricted zone(s)`,
            details: {
                zones: nfzCheck.violatedZones.map((z) => ({
                    name: z.name,
                    type: z.type,
                })),
            },
        });
    }

    // Check 2: Range limit
    const rangeCheck = checkRangeLimit(path, maxRange);
    if (rangeCheck.exceeds) {
        errors.push({
            code: 'RANGE_EXCEEDED',
            message: `Path length (${(rangeCheck.pathLength / 1000).toFixed(1)}km) exceeds drone range (${(maxRange / 1000).toFixed(1)}km)`,
            details: {
                pathLength: rangeCheck.pathLength,
                maxRange,
                overage: rangeCheck.overage,
            },
        });
    }

    // Check 3: Battery capacity (if provided)
    if (currentBattery !== undefined) {
        const batteryCheck = checkBatteryCapacity(path, currentBattery);
        if (!batteryCheck.sufficient) {
            errors.push({
                code: 'BATTERY_INSUFFICIENT',
                message: `Insufficient battery: need ${batteryCheck.requiredBattery}%, have ${currentBattery}%`,
                details: {
                    required: batteryCheck.requiredBattery,
                    current: currentBattery,
                    shortfall: batteryCheck.shortfall,
                },
            });
        } else if (currentBattery < 50) {
            warnings.push({
                code: 'LOW_BATTERY',
                message: `Battery at ${currentBattery}% - consider charging before mission`,
                details: { currentBattery },
            });
        }
    }

    // Check for near-NFZ warnings (within 100m)
    for (const zone of nfzZones) {
        const bufferedZone = turf.buffer(zone.geometry, 100, { units: 'meters' });
        if (bufferedZone) {
            const nearCheck = turf.lineIntersect(path, bufferedZone as Feature<Polygon>);
            if (nearCheck.features.length > 0 && !nfzCheck.violatedZones.includes(zone)) {
                warnings.push({
                    code: 'NEAR_NFZ',
                    message: `Flight path passes within 100m of ${zone.name}`,
                    details: { zoneName: zone.name, zoneType: zone.type },
                });
            }
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
    };
}

/**
 * Format validation result for display
 */
export function formatValidationMessage(result: ValidationResult): string {
    if (result.isValid && result.warnings.length === 0) {
        return '✓ All safety checks passed';
    }

    const messages: string[] = [];

    for (const error of result.errors) {
        messages.push(`✗ ERROR: ${error.message}`);
    }

    for (const warning of result.warnings) {
        messages.push(`⚠ WARNING: ${warning.message}`);
    }

    return messages.join('\n');
}
