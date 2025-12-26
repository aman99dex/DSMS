// ============================================
// Dashboard Page - Overview
// ============================================

import {
    Plane,
    Target,
    Clock,
    AlertTriangle,
    TrendingUp,
    Activity,
    MapPin,
    Battery,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { useDrones } from '@/hooks/useDrones';

export function DashboardPage() {
    const { drones } = useDrones();

    const stats = {
        activeMissions: 2,
        completedToday: 8,
        fleetSize: drones.length,
        alerts: 1,
    };

    const recentMissions = [
        { id: 1, name: 'Survey Zone Alpha', status: 'COMPLETED', time: '2 hours ago', area: '2.4 km²' },
        { id: 2, name: 'Inspection Grid B', status: 'IN_PROGRESS', time: 'Now', area: '1.8 km²' },
        { id: 3, name: 'Mapping Sector C', status: 'PLANNED', time: 'In 30 min', area: '3.2 km²' },
        { id: 4, name: 'Perimeter Check', status: 'COMPLETED', time: '5 hours ago', area: '0.9 km²' },
    ];

    return (
        <div className="h-full overflow-y-auto p-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-4 mb-6">
                <StatCard
                    icon={Target}
                    label="Active Missions"
                    value={stats.activeMissions}
                    color="cyan"
                    trend="+2 today"
                />
                <StatCard
                    icon={Clock}
                    label="Completed Today"
                    value={stats.completedToday}
                    color="green"
                    trend="+23% vs yesterday"
                />
                <StatCard
                    icon={Plane}
                    label="Fleet Size"
                    value={stats.fleetSize}
                    color="hivis"
                    trend="2 active"
                />
                <StatCard
                    icon={AlertTriangle}
                    label="Active Alerts"
                    value={stats.alerts}
                    color="radium"
                    trend="1 critical"
                />
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-3 gap-6">
                {/* Recent Missions */}
                <GlassPanel className="col-span-2" padding="none">
                    <div className="p-4 border-b border-glass-border flex items-center justify-between">
                        <h2 className="font-semibold text-white">Recent Missions</h2>
                        <button className="text-xs text-cyan font-mono hover:underline">View All</button>
                    </div>
                    <div className="divide-y divide-glass-border">
                        {recentMissions.map((mission) => (
                            <div key={mission.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${mission.status === 'COMPLETED' ? 'bg-green-500/20' :
                                        mission.status === 'IN_PROGRESS' ? 'bg-cyan/20' : 'bg-white/10'
                                    }`}>
                                    <Target className={`w-5 h-5 ${mission.status === 'COMPLETED' ? 'text-green-400' :
                                            mission.status === 'IN_PROGRESS' ? 'text-cyan' : 'text-white/50'
                                        }`} />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-white">{mission.name}</p>
                                    <p className="text-xs text-white/50">{mission.time} • {mission.area}</p>
                                </div>
                                <StatusBadge status={mission.status} />
                            </div>
                        ))}
                    </div>
                </GlassPanel>

                {/* Fleet Status */}
                <GlassPanel padding="none">
                    <div className="p-4 border-b border-glass-border flex items-center justify-between">
                        <h2 className="font-semibold text-white">Fleet Status</h2>
                        <Activity className="w-4 h-4 text-cyan" />
                    </div>
                    <div className="p-4 space-y-3">
                        {drones.slice(0, 4).map((drone) => (
                            <div key={drone.id} className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${drone.status === 'FLYING' ? 'bg-cyan animate-pulse' :
                                        drone.status === 'ERROR' ? 'bg-radium' :
                                            drone.status === 'CHARGING' ? 'bg-hivis' : 'bg-white/30'
                                    }`} />
                                <span className="flex-1 text-sm text-white truncate">{drone.name}</span>
                                <div className="flex items-center gap-1 text-xs text-white/50">
                                    <Battery className="w-3 h-3" />
                                    <span className="font-mono">{Math.round(drone.batteryPercent)}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassPanel>
            </div>

            {/* Activity Chart Placeholder */}
            <GlassPanel className="mt-6" padding="none">
                <div className="p-4 border-b border-glass-border flex items-center justify-between">
                    <h2 className="font-semibold text-white">Mission Activity</h2>
                    <div className="flex items-center gap-2 text-xs text-white/50">
                        <TrendingUp className="w-4 h-4 text-cyan" />
                        <span>Last 7 days</span>
                    </div>
                </div>
                <div className="h-48 flex items-center justify-center">
                    <div className="flex items-end gap-2 h-32">
                        {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
                            <div
                                key={i}
                                className="w-12 bg-cyan/30 rounded-t hover:bg-cyan/50 transition-colors"
                                style={{ height: `${height}%` }}
                            />
                        ))}
                    </div>
                </div>
                <div className="px-4 pb-4 flex justify-around text-xs text-white/40 font-mono">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
            </GlassPanel>
        </div>
    );
}

// Stat Card Component
function StatCard({
    icon: Icon,
    label,
    value,
    color,
    trend,
}: {
    icon: React.ElementType;
    label: string;
    value: number;
    color: 'cyan' | 'radium' | 'hivis' | 'green';
    trend: string;
}) {
    const colorClasses = {
        cyan: 'text-cyan bg-cyan/20 border-cyan/30',
        radium: 'text-radium bg-radium/20 border-radium/30',
        hivis: 'text-hivis bg-hivis/20 border-hivis/30',
        green: 'text-green-400 bg-green-500/20 border-green-500/30',
    };

    return (
        <GlassPanel className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center border ${colorClasses[color]}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-2xl font-bold text-white font-mono">{value}</p>
                <p className="text-xs text-white/50">{label}</p>
                <p className={`text-xs font-mono ${color === 'radium' ? 'text-radium' : 'text-green-400'}`}>{trend}</p>
            </div>
        </GlassPanel>
    );
}

// Status Badge
function StatusBadge({ status }: { status: string }) {
    const classes = {
        COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
        IN_PROGRESS: 'bg-cyan/20 text-cyan border-cyan/30',
        PLANNED: 'bg-white/10 text-white/60 border-white/20',
    }[status] || 'bg-white/10 text-white/60 border-white/20';

    return (
        <span className={`px-2 py-1 text-xs font-mono uppercase border rounded ${classes}`}>
            {status.replace('_', ' ')}
        </span>
    );
}
