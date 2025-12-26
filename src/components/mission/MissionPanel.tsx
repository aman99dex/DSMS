// ============================================
// MissionPanel - Flight Controls
// ============================================

import { Play, Square, Pause, RotateCcw, AlertTriangle } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { HudButton } from '@/components/ui/HudButton';
import type { FlightPath, ValidationResult, SimulationState, FlightConfig } from '@/types';

interface MissionPanelProps {
    flightPath: FlightPath | null;
    validation: ValidationResult | null;
    config: FlightConfig;
    simulationState: SimulationState;
    gridSpacing: number;
    onAltitudeChange: (altitude: number) => void;
    onOverlapChange: (overlap: number) => void;
    onSimulate: () => void;
    onPause: () => void;
    onResume: () => void;
    onStop: () => void;
    onClear: () => void;
    onShowAlert: () => void;
}

export function MissionPanel({
    flightPath,
    validation,
    config,
    simulationState,
    gridSpacing,
    onAltitudeChange,
    onOverlapChange,
    onSimulate,
    onPause,
    onResume,
    onStop,
    onClear,
    onShowAlert,
}: MissionPanelProps) {
    const hasPath = flightPath && flightPath.waypointCount > 0;
    const isValid = validation?.isValid ?? true;
    const isSimulating = simulationState.isRunning;
    const isPaused = simulationState.isPaused;

    return (
        <GlassPanel className="flex flex-col gap-4 w-full max-w-2xl mx-auto" glow="cyan">
            {/* Top Row: Sliders */}
            <div className="grid grid-cols-2 gap-6">
                {/* Altitude Slider */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs text-white/60 uppercase tracking-wider">
                            Flight Altitude
                        </label>
                        <span className="font-mono text-sm text-cyan">
                            {config.altitude}m
                        </span>
                    </div>
                    <input
                        type="range"
                        min={20}
                        max={120}
                        step={5}
                        value={config.altitude}
                        onChange={(e) => onAltitudeChange(Number(e.target.value))}
                        className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:bg-cyan [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:shadow-[0_0_10px_#00F0FF] [&::-webkit-slider-thumb]:cursor-pointer"
                        disabled={isSimulating}
                    />
                    <div className="flex justify-between text-[10px] text-white/40 mt-1">
                        <span>20m</span>
                        <span>120m</span>
                    </div>
                </div>

                {/* Overlap Slider */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs text-white/60 uppercase tracking-wider">
                            Image Overlap
                        </label>
                        <span className="font-mono text-sm text-cyan">
                            {Math.round(config.overlap * 100)}%
                        </span>
                    </div>
                    <input
                        type="range"
                        min={60}
                        max={90}
                        step={5}
                        value={config.overlap * 100}
                        onChange={(e) => onOverlapChange(Number(e.target.value) / 100)}
                        className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:bg-cyan [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:shadow-[0_0_10px_#00F0FF] [&::-webkit-slider-thumb]:cursor-pointer"
                        disabled={isSimulating}
                    />
                    <div className="flex justify-between text-[10px] text-white/40 mt-1">
                        <span>60%</span>
                        <span>90%</span>
                    </div>
                </div>
            </div>

            {/* Middle Row: Stats */}
            {hasPath && (
                <div className="grid grid-cols-4 gap-4 py-3 border-y border-white/10">
                    <StatItem label="Distance" value={`${(flightPath.totalDistance / 1000).toFixed(2)} km`} />
                    <StatItem label="Est. Time" value={formatTime(flightPath.estimatedTime)} />
                    <StatItem label="Waypoints" value={flightPath.waypointCount.toString()} />
                    <StatItem label="Grid Spacing" value={`${gridSpacing.toFixed(1)} m`} />
                </div>
            )}

            {/* Validation Warning */}
            {!isValid && validation && (
                <button
                    onClick={onShowAlert}
                    className="flex items-center gap-2 p-2 bg-radium/10 border border-radium/30 rounded text-radium text-sm hover:bg-radium/20 transition-colors"
                >
                    <AlertTriangle className="w-4 h-4" />
                    <span className="font-mono">{validation.errors.length} safety violation(s) detected</span>
                </button>
            )}

            {/* Bottom Row: Actions */}
            <div className="flex items-center justify-center gap-3">
                {!isSimulating ? (
                    <>
                        <HudButton
                            onClick={onSimulate}
                            disabled={!hasPath || !isValid}
                            icon={<Play className="w-4 h-4" />}
                        >
                            Simulate
                        </HudButton>
                        <HudButton
                            variant="ghost"
                            onClick={onClear}
                            disabled={!hasPath}
                            icon={<RotateCcw className="w-4 h-4" />}
                        >
                            Clear
                        </HudButton>
                    </>
                ) : (
                    <>
                        {isPaused ? (
                            <HudButton onClick={onResume} icon={<Play className="w-4 h-4" />}>
                                Resume
                            </HudButton>
                        ) : (
                            <HudButton onClick={onPause} icon={<Pause className="w-4 h-4" />}>
                                Pause
                            </HudButton>
                        )}
                        <HudButton
                            variant="danger"
                            onClick={onStop}
                            icon={<Square className="w-4 h-4" />}
                        >
                            Stop
                        </HudButton>
                    </>
                )}
            </div>

            {/* Simulation Progress */}
            {isSimulating && (
                <div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-cyan transition-all duration-100"
                            style={{
                                width: `${simulationState.progress * 100}%`,
                                boxShadow: '0 0 10px #00F0FF',
                            }}
                        />
                    </div>
                    <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono">
                        <span>Progress: {Math.round(simulationState.progress * 100)}%</span>
                        <span>Elapsed: {formatTime(simulationState.elapsedTime)}</span>
                    </div>
                </div>
            )}
        </GlassPanel>
    );
}

function StatItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="text-center">
            <div className="font-mono text-sm text-cyan">{value}</div>
            <div className="text-[10px] text-white/40 uppercase tracking-wider">{label}</div>
        </div>
    );
}

function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
