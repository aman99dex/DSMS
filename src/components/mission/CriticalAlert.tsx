// ============================================
// CriticalAlert - Safety Violation Modal
// ============================================

import { useState, useEffect } from 'react';
import { X, AlertTriangle, ShieldAlert } from 'lucide-react';
import { HudButton } from '@/components/ui/HudButton';
import type { ValidationResult } from '@/types';

interface CriticalAlertProps {
    isOpen: boolean;
    onClose: () => void;
    validation: ValidationResult | null;
}

export function CriticalAlert({ isOpen, onClose, validation }: CriticalAlertProps) {
    const [glitchText, setGlitchText] = useState('CRITICAL ALERT');

    // Glitch effect on text
    useEffect(() => {
        if (!isOpen) return;

        const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        const originalText = 'CRITICAL ALERT';
        let interval: ReturnType<typeof setInterval>;

        const startGlitch = () => {
            interval = setInterval(() => {
                const glitched = originalText
                    .split('')
                    .map((char, i) => {
                        if (Math.random() > 0.8) {
                            return glitchChars[Math.floor(Math.random() * glitchChars.length)];
                        }
                        return char;
                    })
                    .join('');
                setGlitchText(glitched);
            }, 100);

            setTimeout(() => {
                clearInterval(interval);
                setGlitchText(originalText);
            }, 500);
        };

        startGlitch();
        const glitchInterval = setInterval(startGlitch, 3000);

        return () => {
            clearInterval(interval);
            clearInterval(glitchInterval);
        };
    }, [isOpen]);

    if (!isOpen || !validation) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-void/90 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className="relative w-full max-w-lg animate-[glitch_0.1s_ease-in-out]"
                style={{
                    animation: 'none',
                }}
            >
                {/* Scan line effect */}
                <div
                    className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg"
                    style={{
                        background:
                            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,0,60,0.03) 2px, rgba(255,0,60,0.03) 4px)',
                    }}
                />

                {/* Content */}
                <div className="relative bg-void border-2 border-radium rounded-lg overflow-hidden shadow-[0_0_40px_rgba(255,0,60,0.4)]">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-radium/30 bg-radium/10">
                        <div className="flex items-center gap-3">
                            <ShieldAlert
                                className="w-6 h-6 text-radium animate-pulse"
                                style={{ filter: 'drop-shadow(0 0 8px #FF003C)' }}
                            />
                            <h2
                                className="font-mono text-xl font-bold text-radium tracking-widest"
                                style={{ textShadow: '0 0 10px #FF003C' }}
                            >
                                {glitchText}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white/50 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-4 space-y-4">
                        <p className="text-white/70 text-sm">
                            The following safety violations were detected in your flight path.
                            Mission cannot proceed until resolved.
                        </p>

                        {/* Errors */}
                        <div className="space-y-2">
                            {validation.errors.map((error, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 p-3 bg-radium/10 border border-radium/30 rounded"
                                >
                                    <AlertTriangle className="w-5 h-5 text-radium flex-shrink-0 mt-0.5" />
                                    <div>
                                        <div className="font-mono text-sm text-radium font-semibold">
                                            {error.code.replace(/_/g, ' ')}
                                        </div>
                                        <div className="text-sm text-white/60 mt-1">{error.message}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Warnings */}
                        {validation.warnings.length > 0 && (
                            <div className="space-y-2">
                                <div className="text-xs text-white/40 uppercase tracking-wider">
                                    Additional Warnings
                                </div>
                                {validation.warnings.map((warning, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 p-3 bg-hivis/10 border border-hivis/30 rounded"
                                    >
                                        <AlertTriangle className="w-4 h-4 text-hivis flex-shrink-0 mt-0.5" />
                                        <div className="text-sm text-white/60">{warning.message}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-white/10 flex justify-end">
                        <HudButton variant="danger" onClick={onClose}>
                            Acknowledge
                        </HudButton>
                    </div>
                </div>
            </div>
        </div>
    );
}
