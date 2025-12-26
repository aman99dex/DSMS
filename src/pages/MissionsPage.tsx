// ============================================
// Missions Page - Mission History & Management
// ============================================

import { useState } from 'react';
import {
    Target,
    Plus,
    Search,
    Filter,
    Calendar,
    MapPin,
    Clock,
    ChevronRight,
    MoreVertical,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { HudButton } from '@/components/ui/HudButton';

const mockMissions = [
    {
        id: '1',
        name: 'Agricultural Survey - North Field',
        status: 'COMPLETED',
        date: '2024-12-26',
        drone: 'Phantom Alpha',
        area: '4.2 km²',
        duration: '45 min',
        waypoints: 128,
    },
    {
        id: '2',
        name: 'Infrastructure Inspection - Bridge A',
        status: 'IN_PROGRESS',
        date: '2024-12-26',
        drone: 'Spectre Beta',
        area: '0.8 km²',
        duration: '15 min',
        waypoints: 42,
    },
    {
        id: '3',
        name: 'Topographic Mapping - Zone C',
        status: 'PLANNED',
        date: '2024-12-27',
        drone: 'Unassigned',
        area: '6.1 km²',
        duration: '1h 20min',
        waypoints: 256,
    },
    {
        id: '4',
        name: 'Security Perimeter Check',
        status: 'COMPLETED',
        date: '2024-12-25',
        drone: 'Wraith Delta',
        area: '1.5 km²',
        duration: '22 min',
        waypoints: 64,
    },
    {
        id: '5',
        name: 'Construction Site Progress',
        status: 'FAILED',
        date: '2024-12-25',
        drone: 'Ghost Gamma',
        area: '2.0 km²',
        duration: '8 min',
        waypoints: 32,
    },
];

export function MissionsPage() {
    const [filter, setFilter] = useState<string>('ALL');

    const filteredMissions = filter === 'ALL'
        ? mockMissions
        : mockMissions.filter(m => m.status === filter);

    return (
        <div className="h-full overflow-y-auto p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-semibold text-white">Mission History</h2>
                    <p className="text-sm text-white/50">Manage and review all survey missions</p>
                </div>
                <HudButton icon={<Plus className="w-4 h-4" />}>
                    New Mission
                </HudButton>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                        type="text"
                        placeholder="Search missions..."
                        className="w-full pl-9 pr-4 py-2 bg-white/5 border border-glass-border rounded-lg text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan/50"
                    />
                </div>
                <div className="flex gap-2">
                    {['ALL', 'IN_PROGRESS', 'COMPLETED', 'PLANNED', 'FAILED'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-3 py-2 text-xs font-mono uppercase rounded border transition-colors ${filter === status
                                    ? 'bg-cyan/20 text-cyan border-cyan/50'
                                    : 'bg-white/5 text-white/50 border-glass-border hover:border-white/30'
                                }`}
                        >
                            {status.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Mission List */}
            <GlassPanel padding="none">
                <div className="divide-y divide-glass-border">
                    {filteredMissions.map((mission) => (
                        <div
                            key={mission.id}
                            className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors cursor-pointer group"
                        >
                            {/* Icon */}
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getStatusBg(mission.status)}`}>
                                <Target className={`w-6 h-6 ${getStatusColor(mission.status)}`} />
                            </div>

                            {/* Main Info */}
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-white truncate">{mission.name}</p>
                                <div className="flex items-center gap-4 text-xs text-white/50 mt-1">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {mission.date}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3" />
                                        {mission.area}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {mission.duration}
                                    </span>
                                </div>
                            </div>

                            {/* Drone */}
                            <div className="text-right">
                                <p className="text-sm text-white">{mission.drone}</p>
                                <p className="text-xs text-white/40">{mission.waypoints} waypoints</p>
                            </div>

                            {/* Status */}
                            <StatusBadge status={mission.status} />

                            {/* Actions */}
                            <button className="p-2 text-white/30 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreVertical className="w-4 h-4" />
                            </button>
                            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan transition-colors" />
                        </div>
                    ))}
                </div>
            </GlassPanel>
        </div>
    );
}

function getStatusBg(status: string): string {
    const map: Record<string, string> = {
        COMPLETED: 'bg-green-500/20',
        IN_PROGRESS: 'bg-cyan/20',
        PLANNED: 'bg-white/10',
        FAILED: 'bg-radium/20',
    };
    return map[status] || 'bg-white/10';
}

function getStatusColor(status: string): string {
    const map: Record<string, string> = {
        COMPLETED: 'text-green-400',
        IN_PROGRESS: 'text-cyan',
        PLANNED: 'text-white/50',
        FAILED: 'text-radium',
    };
    return map[status] || 'text-white/50';
}

function StatusBadge({ status }: { status: string }) {
    const classes: Record<string, string> = {
        COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
        IN_PROGRESS: 'bg-cyan/20 text-cyan border-cyan/30',
        PLANNED: 'bg-white/10 text-white/60 border-white/20',
        FAILED: 'bg-radium/20 text-radium border-radium/30',
    };

    return (
        <span className={`px-2 py-1 text-xs font-mono uppercase border rounded ${classes[status] || classes.PLANNED}`}>
            {status.replace('_', ' ')}
        </span>
    );
}
