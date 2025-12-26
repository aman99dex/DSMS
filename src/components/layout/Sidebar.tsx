// ============================================
// Sidebar Navigation Component
// ============================================

import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Map,
    Plane,
    Target,
    Settings,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/map', icon: Map, label: 'Mission Planner' },
    { path: '/missions', icon: Target, label: 'Missions' },
    { path: '/fleet', icon: Plane, label: 'Fleet' },
    { path: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    return (
        <aside
            className={`
        fixed left-0 top-0 bottom-0 z-30
        flex flex-col
        bg-void-light/80 backdrop-blur-xl
        border-r border-glass-border
        transition-all duration-300 ease-out
        ${collapsed ? 'w-16' : 'w-56'}
      `}
        >
            {/* Logo */}
            <div className="h-16 flex items-center justify-center border-b border-glass-border px-4">
                {!collapsed ? (
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded bg-cyan/20 border border-cyan/50 flex items-center justify-center">
                            <Plane className="w-4 h-4 text-cyan" />
                        </div>
                        <span className="font-mono text-sm font-bold text-white tracking-wider">
                            DSMS
                        </span>
                    </div>
                ) : (
                    <div className="w-8 h-8 rounded bg-cyan/20 border border-cyan/50 flex items-center justify-center">
                        <Plane className="w-4 h-4 text-cyan" />
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg
                transition-all duration-200 group
                ${isActive
                                    ? 'bg-cyan/20 text-cyan border border-cyan/30'
                                    : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                                }
              `}
                        >
                            <Icon
                                className={`w-5 h-5 flex-shrink-0 ${isActive ? 'drop-shadow-[0_0_4px_#00F0FF]' : ''}`}
                            />
                            {!collapsed && (
                                <span className="font-medium text-sm truncate">{item.label}</span>
                            )}
                            {isActive && !collapsed && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan shadow-[0_0_6px_#00F0FF]" />
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="h-12 flex items-center justify-center border-t border-glass-border text-white/40 hover:text-cyan transition-colors"
            >
                {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
        </aside>
    );
}
