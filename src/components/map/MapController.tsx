// ============================================
// MapController - The "Void"
// Central map visualization component
// Using MapLibre GL (FREE - no API key required)
// ============================================

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import type { Feature, Polygon, Position } from 'geojson';
import { toMapboxSource } from '@/lib/FlightPathGenerator';
import type { FlightPath, SimulationState } from '@/types';

// Import MapLibre CSS
import 'maplibre-gl/dist/maplibre-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';

// Free dark map style - no API key needed!
const FREE_DARK_STYLE = {
    version: 8 as const,
    name: 'DSMS Dark',
    sources: {
        'osm-tiles': {
            type: 'raster' as const,
            tiles: [
                'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
                'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
                'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
            ],
            tileSize: 256,
            attribution: '© <a href="https://carto.com/">CARTO</a> © <a href="https://openstreetmap.org">OpenStreetMap</a>',
        },
    },
    layers: [
        {
            id: 'osm-tiles-layer',
            type: 'raster' as const,
            source: 'osm-tiles',
            minzoom: 0,
            maxzoom: 19,
        },
    ],
    glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
};

interface MapControllerProps {
    onPolygonCreate?: (polygon: Feature<Polygon>) => void;
    onPolygonDelete?: () => void;
    flightPath?: FlightPath | null;
    simulationState?: SimulationState;
    trailCoordinates?: Position[];
}

// Draw control styles
const drawStyles = [
    // Polygon fill
    {
        id: 'gl-draw-polygon-fill',
        type: 'fill',
        filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
        paint: {
            'fill-color': '#00F0FF',
            'fill-opacity': 0.1,
        },
    },
    // Polygon outline
    {
        id: 'gl-draw-polygon-stroke-active',
        type: 'line',
        filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
        paint: {
            'line-color': '#00F0FF',
            'line-width': 2,
            'line-dasharray': [2, 2],
        },
    },
    // Polygon outline static
    {
        id: 'gl-draw-polygon-stroke-static',
        type: 'line',
        filter: ['all', ['==', '$type', 'Polygon'], ['==', 'mode', 'static']],
        paint: {
            'line-color': '#00F0FF',
            'line-width': 3,
        },
    },
    // Vertex points
    {
        id: 'gl-draw-point',
        type: 'circle',
        filter: ['all', ['==', '$type', 'Point'], ['==', 'meta', 'vertex']],
        paint: {
            'circle-radius': 6,
            'circle-color': '#00F0FF',
            'circle-stroke-color': '#050A0E',
            'circle-stroke-width': 2,
        },
    },
    // Midpoint
    {
        id: 'gl-draw-point-mid',
        type: 'circle',
        filter: ['all', ['==', '$type', 'Point'], ['==', 'meta', 'midpoint']],
        paint: {
            'circle-radius': 3,
            'circle-color': '#00F0FF',
            'circle-opacity': 0.5,
        },
    },
    // Line active
    {
        id: 'gl-draw-line',
        type: 'line',
        filter: ['all', ['==', '$type', 'LineString'], ['!=', 'mode', 'static']],
        paint: {
            'line-color': '#00F0FF',
            'line-width': 2,
        },
    },
];

export function MapController({
    onPolygonCreate,
    onPolygonDelete,
    flightPath,
    simulationState,
    trailCoordinates,
}: MapControllerProps) {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<maplibregl.Map | null>(null);
    const draw = useRef<MapboxDraw | null>(null);
    const droneMarker = useRef<maplibregl.Marker | null>(null);
    const [isMapReady, setIsMapReady] = useState(false);

    // Initialize map
    useEffect(() => {
        if (!mapContainer.current || map.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: FREE_DARK_STYLE,
            center: [-122.4194, 37.7749], // San Francisco
            zoom: 13,
            pitch: 45,
            bearing: -17.6,
            antialias: true,
        });

        const mapInstance = map.current;

        mapInstance.on('load', () => {
            // Initialize draw control
            // @ts-expect-error - MapboxDraw types expect mapbox-gl but works with maplibre
            draw.current = new MapboxDraw({
                displayControlsDefault: false,
                controls: {
                    polygon: true,
                    trash: true,
                },
                styles: drawStyles,
            });

            // @ts-expect-error - MapboxDraw works with MapLibre
            mapInstance.addControl(draw.current, 'top-right');
            mapInstance.addControl(new maplibregl.NavigationControl(), 'top-right');

            // Add layers for flight visualization
            // Flight path layer
            mapInstance.addSource('flight-path', {
                type: 'geojson',
                data: { type: 'FeatureCollection', features: [] },
            });

            mapInstance.addLayer({
                id: 'flight-path-line',
                type: 'line',
                source: 'flight-path',
                paint: {
                    'line-color': '#00F0FF',
                    'line-width': 3,
                    'line-opacity': 0.8,
                },
            });

            // Flight path glow layer
            mapInstance.addLayer({
                id: 'flight-path-glow',
                type: 'line',
                source: 'flight-path',
                paint: {
                    'line-color': '#00F0FF',
                    'line-width': 10,
                    'line-opacity': 0.2,
                    'line-blur': 5,
                },
            }, 'flight-path-line');

            // Trail layer (for simulation)
            mapInstance.addSource('drone-trail', {
                type: 'geojson',
                data: { type: 'FeatureCollection', features: [] },
            });

            mapInstance.addLayer({
                id: 'drone-trail-line',
                type: 'line',
                source: 'drone-trail',
                paint: {
                    'line-color': '#00F0FF',
                    'line-width': 4,
                    'line-opacity': 1,
                },
            });

            mapInstance.addLayer({
                id: 'drone-trail-glow',
                type: 'line',
                source: 'drone-trail',
                paint: {
                    'line-color': '#00F0FF',
                    'line-width': 12,
                    'line-opacity': 0.3,
                    'line-blur': 8,
                },
            }, 'drone-trail-line');

            setIsMapReady(true);
        });

        // Draw events
        mapInstance.on('draw.create', (e: { features: Feature[] }) => {
            const polygon = e.features[0] as Feature<Polygon>;
            if (polygon && polygon.geometry.type === 'Polygon') {
                // Delete any previous polygons (keep only one)
                const allFeatures = draw.current?.getAll();
                if (allFeatures && allFeatures.features.length > 1) {
                    const idsToDelete = allFeatures.features
                        .slice(0, -1)
                        .map((f) => f.id as string);
                    idsToDelete.forEach((id) => draw.current?.delete(id));
                }
                onPolygonCreate?.(polygon);
            }
        });

        mapInstance.on('draw.delete', () => {
            onPolygonDelete?.();
        });

        mapInstance.on('draw.update', (e: { features: Feature[] }) => {
            const polygon = e.features[0] as Feature<Polygon>;
            if (polygon && polygon.geometry.type === 'Polygon') {
                onPolygonCreate?.(polygon);
            }
        });

        return () => {
            if (droneMarker.current) {
                droneMarker.current.remove();
            }
            mapInstance.remove();
            map.current = null;
        };
    }, [onPolygonCreate, onPolygonDelete]);

    // Update flight path layer
    useEffect(() => {
        if (!isMapReady || !map.current) return;

        const source = map.current.getSource('flight-path') as maplibregl.GeoJSONSource;
        if (!source) return;

        if (flightPath && flightPath.waypointCount > 0) {
            source.setData(toMapboxSource(flightPath.path) as GeoJSON.GeoJSON);
        } else {
            source.setData({ type: 'FeatureCollection', features: [] });
        }
    }, [flightPath, isMapReady]);

    // Update drone marker during simulation
    useEffect(() => {
        if (!isMapReady || !map.current) return;

        // Create drone marker if it doesn't exist
        if (!droneMarker.current) {
            const el = document.createElement('div');
            el.innerHTML = `
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="14" fill="#050A0E" stroke="#00F0FF" stroke-width="2"/>
          <path d="M16 6L22 16L16 14L10 16L16 6Z" fill="#00F0FF"/>
          <circle cx="16" cy="16" r="3" fill="#00F0FF"/>
        </svg>
      `;
            el.style.filter = 'drop-shadow(0 0 8px #00F0FF)';
            el.style.transition = 'transform 0.1s ease-out';

            droneMarker.current = new maplibregl.Marker({
                element: el,
                rotationAlignment: 'map',
            })
                .setLngLat([0, 0])
                .addTo(map.current);
        }

        // Update marker position and visibility
        if (simulationState?.isRunning || (simulationState?.progress ?? 0) > 0) {
            droneMarker.current.setLngLat(simulationState?.currentPosition as [number, number]);
            droneMarker.current.setRotation(simulationState?.currentBearing ?? 0);
            droneMarker.current.getElement().style.display = 'block';
        } else {
            droneMarker.current.getElement().style.display = 'none';
        }
    }, [simulationState, isMapReady]);

    // Update trail during simulation
    useEffect(() => {
        if (!isMapReady || !map.current) return;

        const source = map.current.getSource('drone-trail') as maplibregl.GeoJSONSource;
        if (!source) return;

        if (trailCoordinates && trailCoordinates.length > 1) {
            source.setData({
                type: 'FeatureCollection',
                features: [
                    {
                        type: 'Feature',
                        properties: {},
                        geometry: {
                            type: 'LineString',
                            coordinates: trailCoordinates,
                        },
                    },
                ],
            });
        } else {
            source.setData({ type: 'FeatureCollection', features: [] });
        }
    }, [trailCoordinates, isMapReady]);

    return (
        <div className="absolute inset-0">
            <div ref={mapContainer} className="w-full h-full" />

            {/* HUD Overlay */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                <div className="font-mono text-xs text-cyan/50 uppercase tracking-[0.3em]">
                    DSMS // Drone Survey Management System
                </div>
            </div>

            {/* Coordinates Display */}
            {simulationState?.isRunning && (
                <div className="absolute top-16 right-4 z-10">
                    <div className="glass-panel p-2 font-mono text-xs">
                        <div className="text-white/50">LAT</div>
                        <div className="text-cyan">{simulationState.currentPosition[1].toFixed(6)}</div>
                        <div className="text-white/50 mt-1">LNG</div>
                        <div className="text-cyan">{simulationState.currentPosition[0].toFixed(6)}</div>
                        <div className="text-white/50 mt-1">HDG</div>
                        <div className="text-cyan">{Math.round(simulationState.currentBearing)}°</div>
                    </div>
                </div>
            )}

            {/* Scanline overlay */}
            <div
                className="absolute inset-0 pointer-events-none opacity-5"
                style={{
                    background:
                        'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.1) 2px, rgba(0,240,255,0.1) 4px)',
                }}
            />
        </div>
    );
}
