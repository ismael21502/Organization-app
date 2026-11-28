/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', 'monospace'],
      },
      colors: {
        workshop: {
          bg: '#0d1117',
          surface: '#161b22',
          card: '#1b2128',
          border: '#30363d',
          borderLight: '#21262d',
          muted: '#8b949e',
          text: '#c9d1d9',
          heading: '#f0f6fc',
          accent: '#388bfd',
          accentLight: '#58a6ff',
          success: '#238636',
          warning: '#d29922',
          danger: '#da3633',
          purple: '#8957e5'
        }
      }
    },
  },
  plugins: [],
}
