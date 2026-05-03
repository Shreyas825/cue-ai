/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cue: {
          bg: '#F8FAFC',
          primary: '#1E293B',
          accent: '#3B82F6',
          calm: '#E2E8F0',
          text: '#0F172A',
          emergency: '#EF4444'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
