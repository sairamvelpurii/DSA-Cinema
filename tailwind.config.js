/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cinema: {
          bg: '#070A10',
          navy: '#0B111E',
          panel: '#101827',
          elevated: '#162033',
          border: 'rgba(148, 163, 184, 0.16)',
          teal: '#14B8A6',
          tealBright: '#2DD4BF',
          amber: '#F59E0B',
          amberBright: '#FBBF24',
          rose: '#F43F5E',
          emerald: '#10B981',
        }
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'glow-teal': '0 0 28px -6px rgba(20, 184, 166, 0.35)',
        'glow-amber': '0 0 28px -6px rgba(245, 158, 11, 0.3)',
      }
    },
  },
  plugins: [],
};
