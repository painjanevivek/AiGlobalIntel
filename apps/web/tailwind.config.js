/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                agip: {
                    bg: '#0b0a14',
                    surface: '#12101f',
                    panel: '#171430',
                    border: 'rgba(168, 130, 255, 0.08)',
                    'border-bright': 'rgba(168, 130, 255, 0.18)',
                    // Primary purples
                    primary: '#a855f7',
                    'primary-bright': '#c084fc',
                    'primary-dim': '#7c3aed',
                    violet: '#8b5cf6',
                    // Accent colors
                    cyan: '#22d3ee',
                    amber: '#fbbf24',
                    red: '#ef4444',
                    green: '#34d399',
                    blue: '#60a5fa',
                    magenta: '#e879f9',
                    orange: '#fb923c',
                    pink: '#f472b6',
                    indigo: '#818cf8',
                },
            },
            fontFamily: {
                mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
                'pulse-ring': 'pulse-ring 1.5s ease-out infinite',
                'slide-in-right': 'slide-in-right 0.3s ease-out',
                'slide-in-up': 'slide-in-up 0.3s ease-out',
                'fade-in': 'fade-in 0.2s ease-out',
                'scan-line': 'scan-line 4s linear infinite',
                'globe-spin': 'globe-spin 60s linear infinite',
                'radar-sweep': 'radar-sweep 4s linear infinite',
            },
            keyframes: {
                'pulse-glow': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.5' },
                },
                'pulse-ring': {
                    '0%': { transform: 'scale(1)', opacity: '1' },
                    '100%': { transform: 'scale(2.5)', opacity: '0' },
                },
                'slide-in-right': {
                    from: { transform: 'translateX(100%)', opacity: '0' },
                    to: { transform: 'translateX(0)', opacity: '1' },
                },
                'slide-in-up': {
                    from: { transform: 'translateY(20px)', opacity: '0' },
                    to: { transform: 'translateY(0)', opacity: '1' },
                },
                'fade-in': {
                    from: { opacity: '0' },
                    to: { opacity: '1' },
                },
                'scan-line': {
                    '0%': { transform: 'translateY(-100%)' },
                    '100%': { transform: 'translateY(100%)' },
                },
                'globe-spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                },
                'radar-sweep': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                },
            },
            boxShadow: {
                'glow-purple': '0 0 20px rgba(168, 85, 247, 0.2)',
                'glow-violet': '0 0 30px rgba(139, 92, 246, 0.15)',
                'glow-red': '0 0 20px rgba(239, 68, 68, 0.15)',
                'glow-amber': '0 0 20px rgba(251, 191, 36, 0.15)',
                'glow-cyan': '0 0 20px rgba(34, 211, 238, 0.15)',
            },
        },
    },
    plugins: [],
};
