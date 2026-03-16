import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base:     '#0d0906',   // blackest espresso
          surface:  '#130e09',   // dark roast
          elevated: '#1c1510',   // warm brown surface
          hover:    '#241c14',   // mocha hover
        },
        accent: {
          DEFAULT: '#c4793a',              // caramel
          bright:  '#e8a04a',              // golden latte
          dim:     '#7a4a20',              // dark caramel
          glow:    'rgba(196,121,58,0.25)',
        },
        hot:  '#e85c2e',   // burnt sienna
        cool: '#a3c4a8',   // sage / matcha
        ink: {
          primary:   '#f0e0c8',  // cream
          secondary: '#b89070',  // latte tan
          muted:     '#6b5040',  // mocha
        },
        border: {
          subtle: 'rgba(240,210,170,0.05)',
          DEFAULT: 'rgba(240,210,170,0.08)',
          active:  'rgba(196,121,58,0.45)',
        },
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'wave-1': 'wave 1.1s ease-in-out infinite',
        'wave-2': 'wave 1.1s ease-in-out infinite 0.15s',
        'wave-3': 'wave 1.1s ease-in-out infinite 0.3s',
        'wave-4': 'wave 1.1s ease-in-out infinite 0.45s',
        'wave-5': 'wave 1.1s ease-in-out infinite 0.6s',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in': 'fadeIn 0.5s ease forwards',
        'progress-fill': 'progressFill 2s ease forwards',
        'scan-line': 'scanLine 3s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        wave: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(196,121,58,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(196,121,58,0.6), 0 0 80px rgba(196,121,58,0.2)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        progressFill: {
          from: { width: '0%' },
          to:   { width: '100%' },
        },
        scanLine: {
          from: { transform: 'translateY(-100%)' },
          to:   { transform: 'translateY(400%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
export default config
