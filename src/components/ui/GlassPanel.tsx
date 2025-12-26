// ============================================
// GlassPanel - Glassmorphism Container
// ============================================

import type { ReactNode, HTMLAttributes } from 'react';

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    className?: string;
    glow?: 'cyan' | 'radium' | 'none';
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function GlassPanel({
    children,
    className = '',
    glow = 'none',
    padding = 'md',
    ...props
}: GlassPanelProps) {
    const paddingClass = {
        none: '',
        sm: 'p-2',
        md: 'p-4',
        lg: 'p-6',
    }[padding];

    const glowClass = {
        none: '',
        cyan: 'shadow-[0_0_20px_rgba(0,240,255,0.2)]',
        radium: 'shadow-[0_0_20px_rgba(255,0,60,0.2)]',
    }[glow];

    return (
        <div
            className={`
        glass-panel
        ${paddingClass}
        ${glowClass}
        ${className}
      `}
            {...props}
        >
            {children}
        </div>
    );
}
