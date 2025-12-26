// ============================================
// ProgressRing - Circular Progress Indicator
// ============================================

interface ProgressRingProps {
    value: number; // 0-100
    size?: number;
    strokeWidth?: number;
    showValue?: boolean;
    critical?: boolean;
    className?: string;
}

export function ProgressRing({
    value,
    size = 40,
    strokeWidth = 3,
    showValue = true,
    critical = false,
    className = '',
}: ProgressRingProps) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (value / 100) * circumference;

    // Determine color based on value
    const getColor = () => {
        if (critical || value < 20) return '#FF003C'; // radium
        if (value < 40) return '#FCEE09'; // hivis
        return '#00F0FF'; // cyan
    };

    const color = getColor();

    return (
        <div className={`relative inline-flex items-center justify-center ${className}`}>
            <svg
                width={size}
                height={size}
                className={critical ? 'animate-pulse' : ''}
            >
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={strokeWidth}
                />
                {/* Progress circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{
                        transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease',
                        filter: `drop-shadow(0 0 4px ${color})`,
                    }}
                />
            </svg>
            {showValue && (
                <span
                    className="absolute font-mono text-xs font-medium"
                    style={{ color }}
                >
                    {Math.round(value)}
                </span>
            )}
        </div>
    );
}
