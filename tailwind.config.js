/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        surface: {
          0: '#0f1117',
          1: '#161b26',
          2: '#1e2535',
          3: '#252d40',
          4: '#2e3850',
        },
        accent: {
          DEFAULT: '#6ea8fe',
          dim: '#4d8de8',
          muted: '#2a4a7f',
        },
        success: '#4ade80',
        warning: '#fbbf24',
        danger: '#f87171',
        muted: '#64748b',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
