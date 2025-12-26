// ============================================
// HudButton - Cyberpunk HUD Button
// ============================================

import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface HudButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: 'primary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    icon?: ReactNode;
    loading?: boolean;
}

export function HudButton({
    children,
    variant = 'primary',
    size = 'md',
    icon,
    loading = false,
    className = '',
    disabled,
    ...props
}: HudButtonProps) {
    const sizeClasses = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base',
    }[size];

    const variantClasses = {
        primary: `
      border-cyan/50 text-cyan bg-void-light/50
      hover:border-cyan hover:bg-cyan/10 hover:shadow-[0_0_20px_rgba(0,240,255,0.3)]
      active:scale-95
    `,
        danger: `
      border-radium/50 text-radium bg-void-light/50
      hover:border-radium hover:bg-radium/10 hover:shadow-[0_0_20px_rgba(255,0,60,0.3)]
      active:scale-95
    `,
        ghost: `
      border-white/20 text-white/70 bg-transparent
      hover:border-white/40 hover:text-white hover:bg-white/5
      active:scale-95
    `,
    }[variant];

    return (
        <button
            className={`
        relative overflow-hidden
        font-mono font-medium uppercase tracking-wider
        border rounded
        transition-all duration-200 ease-out
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
        flex items-center justify-center gap-2
        ${sizeClasses}
        ${variantClasses}
        ${className}
      `}
            disabled={disabled || loading}
            {...props}
        >
            {loading && (
                <span className="absolute inset-0 flex items-center justify-center bg-void/80">
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                </span>
            )}
            {icon && <span className="w-4 h-4">{icon}</span>}
            {children}
        </button>
    );
}
