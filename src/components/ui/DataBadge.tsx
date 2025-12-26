// ============================================
// DataBadge - Status Badge Component
// ============================================

import type { ReactNode } from 'react';

type BadgeVariant = 'idle' | 'flying' | 'charging' | 'error' | 'offline' | 'success' | 'warning';

interface DataBadgeProps {
    variant: BadgeVariant;
    children: ReactNode;
    pulse?: boolean;
    className?: string;
}

export function DataBadge({
    variant,
    children,
    pulse = false,
    className = '',
}: DataBadgeProps) {
    const variantClasses: Record<BadgeVariant, string> = {
        idle: 'bg-white/10 text-white/70 border-white/20',
        flying: 'bg-cyan/20 text-cyan border-cyan/50',
        charging: 'bg-hivis/20 text-hivis border-hivis/50',
        error: 'bg-radium/20 text-radium border-radium/50',
        offline: 'bg-white/5 text-white/40 border-white/10',
        success: 'bg-green-500/20 text-green-400 border-green-500/50',
        warning: 'bg-hivis/20 text-hivis border-hivis/50',
    };

    const pulseClasses: Record<BadgeVariant, string> = {
        idle: '',
        flying: 'animate-pulse-cyan',
        charging: '',
        error: 'animate-flash-red',
        offline: '',
        success: '',
        warning: '',
    };

    return (
        <span
            className={`
        inline-flex items-center
        px-2 py-0.5
        text-xs font-mono font-medium uppercase tracking-wider
        border rounded
        ${variantClasses[variant]}
        ${pulse ? pulseClasses[variant] : ''}
        ${className}
      `}
        >
            {children}
        </span>
    );
}

// Utility to map drone status to badge variant
export function statusToVariant(status: string): BadgeVariant {
    const mapping: Record<string, BadgeVariant> = {
        IDLE: 'idle',
        FLYING: 'flying',
        RETURNING: 'flying',
        CHARGING: 'charging',
        ERROR: 'error',
        OFFLINE: 'offline',
    };
    return mapping[status] || 'idle';
}
