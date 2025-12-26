// ============================================
// Fleet Page - Drone Management
// ============================================

import { useState } from 'react';
import {
    Plane,
    Plus,
    Search,
    Settings,
    Wifi,
    Battery,
    MapPin,
    Activity,
    RefreshCw,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { HudButton } from '@/components/ui/HudButton';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { useDrones } from '@/hooks/useDrones';

export function FleetPage() {
    const { drones, loading, refreshDrones } = useDrones();
    const [selectedDrone, setSelectedDrone] = useState<string | null>(null);

    const selected = drones.find(d => d.id === selectedDrone);

    return (
        <div className="h-full overflow-hidden p-6 flex gap-6">
            {/* Drone List */}
            <div className="w-96 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white">Fleet ({drones.length})</h2>
                    <div className="flex gap-2">
                        <HudButton variant="ghost" size="sm" onClick={refreshDrones} disabled={loading}>
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        </HudButton>
                        <HudButton size="sm" icon={<Plus className="w-4 h-4" />}>
                            Add
                        </HudButton>
                    </div>
                </div>

                {/* Search */}
                <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                        type="text"
                        placeholder="Search drones..."
                        className="w-full pl-9 pr-4 py-2 bg-white/5 border border-glass-border rounded-lg text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan/50"
                    />
                </div>

                {/* Drone Cards */}
                <div className="flex-1 overflow-y-auto space-y-3">
                    {drones.map((drone) => (
                        <GlassPanel
                            key={drone.id}
                            className={`cursor-pointer transition-all ${selectedDrone === drone.id
                                    ? 'border-cyan shadow-[0_0_20px_rgba(0,240,255,0.2)]'
                                    : 'hover:border-white/30'
                                }`}
                            padding="sm"
                            onClick={() => setSelectedDrone(drone.id)}
                        >
                            <div className="flex items-center gap-3">
                                <ProgressRing value={drone.batteryPercent} size={44} />
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-white truncate">{drone.name}</p>
                                    <p className="text-xs text-white/50">{drone.model}</p>
                                </div>
                                <StatusDot status={drone.status} />
                            </div>
                        </GlassPanel>
                    ))}
                </div>
            </div>

            {/* Drone Details */}
            <div className="flex-1">
                {selected ? (
                    <GlassPanel className="h-full flex flex-col">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-cyan/20 border border-cyan/30 flex items-center justify-center">
                                    <Plane className="w-8 h-8 text-cyan" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold text-white">{selected.name}</h2>
                                    <p className="text-sm text-white/50">{selected.model}</p>
                                    <StatusBadge status={selected.status} />
                                </div>
                            </div>
                            <HudButton variant="ghost" icon={<Settings className="w-4 h-4" />}>
                                Configure
                            </HudButton>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <StatBox
                                icon={Battery}
                                label="Battery"
                                value={`${Math.round(selected.batteryPercent)}%`}
                                color={selected.batteryPercent < 20 ? 'radium' : 'cyan'}
                            />
                            <StatBox
                                icon={Wifi}
                                label="Signal"
                                value={`${selected.signalStrength}%`}
                                color={selected.signalStrength > 70 ? 'cyan' : 'hivis'}
                            />
                            <StatBox
                                icon={MapPin}
                                label="Range"
                                value={`${(selected.maxRange / 1000).toFixed(0)} km`}
                                color="cyan"
                            />
                        </div>

                        {/* Live Telemetry */}
                        <div className="flex-1">
                            <h3 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">
                                Live Telemetry
                            </h3>
                            <GlassPanel className="bg-void">
                                <div className="grid grid-cols-2 gap-4">
                                    <TelemetryItem label="Latitude" value={selected.currentPosition?.[1]?.toFixed(6) || 'N/A'} />
                                    <TelemetryItem label="Longitude" value={selected.currentPosition?.[0]?.toFixed(6) || 'N/A'} />
                                    <TelemetryItem label="Max Speed" value={`${selected.maxSpeed} m/s`} />
                                    <TelemetryItem label="Last Seen" value={new Date(selected.last_seen).toLocaleTimeString()} />
                                </div>
                            </GlassPanel>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 mt-6">
                            <HudButton className="flex-1" disabled={selected.status !== 'IDLE'}>
                                Start Mission
                            </HudButton>
                            <HudButton variant="ghost" className="flex-1">
                                View History
                            </HudButton>
                        </div>
                    </GlassPanel>
                ) : (
                    <GlassPanel className="h-full flex items-center justify-center">
                        <div className="text-center text-white/40">
                            <Plane className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>Select a drone to view details</p>
                        </div>
                    </GlassPanel>
                )}
            </div>
        </div>
    );
}

function StatusDot({ status }: { status: string }) {
    const colors: Record<string, string> = {
        FLYING: 'bg-cyan animate-pulse',
        IDLE: 'bg-green-400',
        CHARGING: 'bg-hivis',
        ERROR: 'bg-radium',
        OFFLINE: 'bg-white/30',
    };
    return <div className={`w-3 h-3 rounded-full ${colors[status] || colors.OFFLINE}`} />;
}

function StatusBadge({ status }: { status: string }) {
    const classes: Record<string, string> = {
        FLYING: 'bg-cyan/20 text-cyan',
        IDLE: 'bg-green-500/20 text-green-400',
        CHARGING: 'bg-hivis/20 text-hivis',
        ERROR: 'bg-radium/20 text-radium',
        OFFLINE: 'bg-white/10 text-white/50',
    };
    return (
        <span className={`mt-1 inline-block px-2 py-0.5 text-xs font-mono rounded ${classes[status] || classes.OFFLINE}`}>
            {status}
        </span>
    );
}

function StatBox({
    icon: Icon,
    label,
    value,
    color,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
    color: 'cyan' | 'radium' | 'hivis';
}) {
    const borderColor = {
        cyan: 'border-cyan/30',
        radium: 'border-radium/30',
        hivis: 'border-hivis/30',
    }[color];

    const iconColor = {
        cyan: 'text-cyan',
        radium: 'text-radium',
        hivis: 'text-hivis',
    }[color];

    return (
        <div className={`p-3 rounded-lg border ${borderColor} bg-white/5`}>
            <Icon className={`w-5 h-5 ${iconColor} mb-2`} />
            <p className="text-lg font-mono font-bold text-white">{value}</p>
            <p className="text-xs text-white/50">{label}</p>
        </div>
    );
}

function TelemetryItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs text-white/40 mb-1">{label}</p>
            <p className="font-mono text-sm text-cyan">{value}</p>
        </div>
    );
}
