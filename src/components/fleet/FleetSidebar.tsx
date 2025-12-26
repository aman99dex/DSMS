// ============================================
// FleetSidebar - Collapsible Fleet Dashboard
// ============================================

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plane, RefreshCw } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { HudButton } from '@/components/ui/HudButton';
import { DroneCard } from '@/components/fleet/DroneCard';
import { useDrones } from '@/hooks/useDrones';
import type { Drone } from '@/types';

interface FleetSidebarProps {
    onDroneSelect?: (drone: Drone) => void;
    selectedDroneId?: string;
}

export function FleetSidebar({ onDroneSelect, selectedDroneId }: FleetSidebarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { drones, loading, error, refreshDrones } = useDrones();

    // Count drones by status
    const statusCounts = drones.reduce((acc, drone) => {
        acc[drone.status] = (acc[drone.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div
            className={`
        fixed top-4 left-4 bottom-4 z-20
        transition-all duration-300 ease-out
        ${isCollapsed ? 'w-12' : 'w-80'}
      `}
        >
            <GlassPanel
                className="h-full flex flex-col overflow-hidden"
                padding="none"
                glow="cyan"
            >
                {/* Header */}
                <div className="p-3 border-b border-white/10 flex items-center justify-between">
                    {!isCollapsed && (
                        <>
                            <div className="flex items-center gap-2">
                                <Plane className="w-5 h-5 text-cyan" style={{ filter: 'drop-shadow(0 0 4px #00F0FF)' }} />
                                <span className="font-mono text-sm font-semibold text-white uppercase tracking-wider">
                                    Fleet Roster
                                </span>
                            </div>
                            <HudButton
                                variant="ghost"
                                size="sm"
                                onClick={refreshDrones}
                                disabled={loading}
                            >
                                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                            </HudButton>
                        </>
                    )}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1 text-white/50 hover:text-cyan transition-colors"
                    >
                        {isCollapsed ? (
                            <ChevronRight className="w-4 h-4" />
                        ) : (
                            <ChevronLeft className="w-4 h-4" />
                        )}
                    </button>
                </div>

                {/* Stats Summary */}
                {!isCollapsed && (
                    <div className="p-3 border-b border-white/10 grid grid-cols-4 gap-2">
                        <StatBox label="Total" value={drones.length} />
                        <StatBox label="Active" value={statusCounts['FLYING'] || 0} color="cyan" />
                        <StatBox label="Idle" value={statusCounts['IDLE'] || 0} />
                        <StatBox label="Error" value={statusCounts['ERROR'] || 0} color="radium" />
                    </div>
                )}

                {/* Drone List */}
                {!isCollapsed && (
                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {error && (
                            <div className="text-radium text-sm font-mono p-2 bg-radium/10 rounded border border-radium/30">
                                {error}
                            </div>
                        )}
                        {loading && drones.length === 0 ? (
                            <div className="flex items-center justify-center h-32">
                                <div className="w-8 h-8 border-2 border-cyan border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : (
                            drones.map((drone) => (
                                <DroneCard
                                    key={drone.id}
                                    drone={drone}
                                    selected={drone.id === selectedDroneId}
                                    onSelect={onDroneSelect}
                                />
                            ))
                        )}
                    </div>
                )}

                {/* Collapsed View */}
                {isCollapsed && (
                    <div className="flex-1 flex flex-col items-center py-4 gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan/20 border border-cyan/50 flex items-center justify-center">
                            <span className="font-mono text-xs text-cyan">{drones.length}</span>
                        </div>
                        {statusCounts['FLYING'] > 0 && (
                            <div className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
                        )}
                        {statusCounts['ERROR'] > 0 && (
                            <div className="w-2 h-2 rounded-full bg-radium animate-pulse" />
                        )}
                    </div>
                )}
            </GlassPanel>
        </div>
    );
}

// Stat Box Mini Component
function StatBox({
    label,
    value,
    color,
}: {
    label: string;
    value: number;
    color?: 'cyan' | 'radium';
}) {
    const colorClass = color === 'cyan' ? 'text-cyan' : color === 'radium' ? 'text-radium' : 'text-white';

    return (
        <div className="text-center">
            <div className={`font-mono text-lg font-bold ${colorClass}`}>{value}</div>
            <div className="text-[10px] text-white/40 uppercase tracking-wider">{label}</div>
        </div>
    );
}
