// ============================================
// DroneCard - Individual Drone Status Card
// ============================================

import { Wifi, WifiOff, Battery, Radio } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { DataBadge, statusToVariant } from '@/components/ui/DataBadge';
import { ProgressRing } from '@/components/ui/ProgressRing';
import type { Drone } from '@/types';

interface DroneCardProps {
    drone: Drone;
    selected?: boolean;
    onSelect?: (drone: Drone) => void;
}

export function DroneCard({ drone, selected = false, onSelect }: DroneCardProps) {
    const isFlying = drone.status === 'FLYING';
    const isCriticalBattery = drone.batteryPercent < 20;
    const isOffline = drone.status === 'OFFLINE' || drone.signalStrength === 0;

    return (
        <GlassPanel
            className={`
        cursor-pointer
        transition-all duration-300 ease-out
        ${selected ? 'border-cyan shadow-[0_0_20px_rgba(0,240,255,0.3)]' : ''}
        ${isFlying ? 'animate-[pulse-cyan_2s_ease-in-out_infinite]' : ''}
        ${isCriticalBattery && !isOffline ? 'animate-[flash-red_0.5s_ease-in-out_infinite]' : ''}
        hover:border-white/30 hover:bg-white/10
      `}
            padding="sm"
            onClick={() => onSelect?.(drone)}
        >
            <div className="flex items-start justify-between gap-3">
                {/* Left: Battery Ring */}
                <ProgressRing
                    value={drone.batteryPercent}
                    size={48}
                    strokeWidth={4}
                    critical={isCriticalBattery}
                />

                {/* Center: Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-semibold text-white truncate">
                            {drone.name}
                        </span>
                        <DataBadge variant={statusToVariant(drone.status)} pulse={isFlying}>
                            {drone.status}
                        </DataBadge>
                    </div>
                    <p className="text-xs text-white/50 truncate">{drone.model}</p>
                </div>

                {/* Right: Signal */}
                <div className="flex flex-col items-center gap-1">
                    {isOffline ? (
                        <WifiOff className="w-4 h-4 text-white/30" />
                    ) : (
                        <Wifi
                            className={`w-4 h-4 ${drone.signalStrength > 70
                                    ? 'text-cyan'
                                    : drone.signalStrength > 30
                                        ? 'text-hivis'
                                        : 'text-radium'
                                }`}
                            style={{
                                filter:
                                    drone.signalStrength > 70
                                        ? 'drop-shadow(0 0 4px #00F0FF)'
                                        : undefined,
                            }}
                        />
                    )}
                    <span className="text-xs font-mono text-white/50">
                        {isOffline ? '--' : `${drone.signalStrength}%`}
                    </span>
                </div>
            </div>

            {/* Bottom Stats */}
            <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-white/50">
                    <Battery className="w-3 h-3" />
                    <span className="font-mono">{Math.round(drone.batteryPercent)}%</span>
                </div>
                <div className="flex items-center gap-1 text-white/50">
                    <Radio className="w-3 h-3" />
                    <span className="font-mono">{(drone.maxRange / 1000).toFixed(0)}km range</span>
                </div>
            </div>
        </GlassPanel>
    );
}
