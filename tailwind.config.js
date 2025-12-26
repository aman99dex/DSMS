/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                void: {
                    DEFAULT: '#050A0E',
                    light: '#0A1419',
                },
                cyan: {
                    DEFAULT: '#00F0FF',
                    dim: '#00A3B3',
                },
                radium: {
                    DEFAULT: '#FF003C',
                    dim: '#B3002A',
                },
                hivis: {
                    DEFAULT: '#FCEE09',
                    dim: '#C4BA07',
                },
                glass: 'rgba(255, 255, 255, 0.05)',
                'glass-border': 'rgba(255, 255, 255, 0.1)',
            },
            fontFamily: {
                mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'glow-cyan': '0 0 20px rgba(0, 240, 255, 0.5)',
                'glow-radium': '0 0 20px rgba(255, 0, 60, 0.5)',
                'glow-hivis': '0 0 20px rgba(252, 238, 9, 0.5)',
                'panel': '0 4px 30px rgba(0, 0, 0, 0.5)',
            },
            animation: {
                'pulse-cyan': 'pulse-cyan 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'flash-red': 'flash-red 0.5s ease-in-out infinite',
                'glitch': 'glitch 0.3s ease-in-out infinite',
                'scan': 'scan 2s linear infinite',
            },
            keyframes: {
                'pulse-cyan': {
                    '0%, 100%': { boxShadow: '0 0 5px #00F0FF, 0 0 10px #00F0FF' },
                    '50%': { boxShadow: '0 0 20px #00F0FF, 0 0 40px #00F0FF' },
                },
                'flash-red': {
                    '0%, 100%': { borderColor: '#FF003C' },
                    '50%': { borderColor: 'transparent' },
                },
                'glitch': {
                    '0%': { transform: 'translate(0)' },
                    '20%': { transform: 'translate(-2px, 2px)' },
                    '40%': { transform: 'translate(-2px, -2px)' },
                    '60%': { transform: 'translate(2px, 2px)' },
                    '80%': { transform: 'translate(2px, -2px)' },
                    '100%': { transform: 'translate(0)' },
                },
                'scan': {
                    '0%': { backgroundPosition: '0 -100%' },
                    '100%': { backgroundPosition: '0 100%' },
                },
            },
        },
    },
    plugins: [],
}
