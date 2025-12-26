// ============================================
// Mission Planner Page (Map)
// ============================================

import { useState, useCallback } from 'react';
import type { Feature, Polygon } from 'geojson';
import { MapController } from '@/components/map/MapController';
import { MissionPanel } from '@/components/mission/MissionPanel';
import { CriticalAlert } from '@/components/mission/CriticalAlert';
import { useFlightPlanner } from '@/hooks/useFlightPlanner';
import { useSimulation } from '@/hooks/useSimulation';

export function MapPage() {
    const {
        flightPath,
        config,
        validation,
        setPolygon,
        setAltitude,
        setOverlap,
        clearPath,
        gridSpacing,
    } = useFlightPlanner();

    const {
        state: simulationState,
        trailCoordinates,
        start: startSimulation,
        pause: pauseSimulation,
        resume: resumeSimulation,
        stop: stopSimulation,
    } = useSimulation();

    const [showAlert, setShowAlert] = useState(false);

    const handlePolygonCreate = useCallback((polygon: Feature<Polygon>) => {
        setPolygon(polygon);
    }, [setPolygon]);

    const handlePolygonDelete = useCallback(() => {
        setPolygon(null);
        stopSimulation();
    }, [setPolygon, stopSimulation]);

    const handleSimulate = useCallback(() => {
        if (flightPath?.path) {
            startSimulation(flightPath.path);
        }
    }, [flightPath, startSimulation]);

    const handleClear = useCallback(() => {
        clearPath();
        stopSimulation();
    }, [clearPath, stopSimulation]);

    return (
        <div className="relative h-full w-full">
            {/* Map Canvas */}
            <MapController
                onPolygonCreate={handlePolygonCreate}
                onPolygonDelete={handlePolygonDelete}
                flightPath={flightPath}
                simulationState={simulationState}
                trailCoordinates={trailCoordinates}
            />

            {/* Mission Panel - Bottom */}
            <div className="absolute bottom-4 left-4 right-4 z-20">
                <MissionPanel
                    flightPath={flightPath}
                    validation={validation}
                    config={config}
                    simulationState={simulationState}
                    gridSpacing={gridSpacing}
                    onAltitudeChange={setAltitude}
                    onOverlapChange={setOverlap}
                    onSimulate={handleSimulate}
                    onPause={pauseSimulation}
                    onResume={resumeSimulation}
                    onStop={stopSimulation}
                    onClear={handleClear}
                    onShowAlert={() => setShowAlert(true)}
                />
            </div>

            {/* Critical Alert */}
            <CriticalAlert
                isOpen={showAlert}
                onClose={() => setShowAlert(false)}
                validation={validation}
            />
        </div>
    );
}
