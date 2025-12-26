// ============================================
// Topbar Component
// ============================================

import { Bell, Search, User, Moon, Sun } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';

const pageTitles: Record<string, string> = {
    '/': 'Dashboard',
    '/map': 'Mission Planner',
    '/missions': 'Missions',
    '/fleet': 'Fleet Management',
    '/settings': 'Settings',
};

export function Topbar() {
    const location = useLocation();
    const { toggleTheme, isDark } = useTheme();
    const title = pageTitles[location.pathname] || 'DSMS';

    return (
        <header className="h-16 flex items-center justify-between px-6 border-b border-glass-border bg-void-light/50 dark:bg-void-light/50 light:bg-slate-100/90 backdrop-blur-sm transition-colors duration-300">
            {/* Page Title */}
            <div>
                <h1 className="text-lg font-semibold text-white dark:text-white light:text-slate-800">{title}</h1>
                <p className="text-xs text-white/40 dark:text-white/40 light:text-slate-500 font-mono uppercase tracking-wider">
                    Drone Survey Management System
                </p>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
                {/* Theme Toggle Tab Button */}
                <div className="flex items-center bg-white/5 dark:bg-white/5 light:bg-slate-200 rounded-lg p-1 border border-glass-border dark:border-glass-border light:border-slate-300">
                    <button
                        onClick={toggleTheme}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${isDark
                            ? 'bg-cyan/20 text-cyan shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                            : 'text-white/50 dark:text-white/50 light:text-slate-500 hover:text-white dark:hover:text-white light:hover:text-slate-700'
                            }`}
                    >
                        <Moon className="w-4 h-4" />
                        <span className="hidden sm:inline">Dark</span>
                    </button>
                    <button
                        onClick={toggleTheme}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${!isDark
                            ? 'bg-amber-500/20 text-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                            : 'text-white/50 dark:text-white/50 light:text-slate-500 hover:text-white dark:hover:text-white light:hover:text-slate-700'
                            }`}
                    >
                        <Sun className="w-4 h-4" />
                        <span className="hidden sm:inline">Light</span>
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 dark:text-white/30 light:text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="w-48 pl-9 pr-4 py-2 bg-white/5 dark:bg-white/5 light:bg-white border border-glass-border dark:border-glass-border light:border-slate-300 rounded-lg text-sm text-white dark:text-white light:text-slate-800 placeholder-white/30 dark:placeholder-white/30 light:placeholder-slate-400 focus:outline-none focus:border-cyan/50 transition-colors"
                    />
                </div>

                {/* Notifications */}
                <button className="relative p-2 text-white/50 dark:text-white/50 light:text-slate-500 hover:text-white dark:hover:text-white light:hover:text-slate-700 transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-radium rounded-full" />
                </button>

                {/* User */}
                <button className="flex items-center gap-2 p-2 text-white/50 dark:text-white/50 light:text-slate-500 hover:text-white dark:hover:text-white light:hover:text-slate-700 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-cyan/20 border border-cyan/30 flex items-center justify-center">
                        <User className="w-4 h-4 text-cyan" />
                    </div>
                </button>
            </div>
        </header>
    );
}
