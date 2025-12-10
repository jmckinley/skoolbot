/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f5f3',
          100: '#c7e7e2',
          200: '#a2d8cf',
          300: '#7dc9bc',
          400: '#61bdad',
          500: '#45b29e', // Main brand color
          600: '#3ea592',
          700: '#369583',
          800: '#2e8574',
          900: '#1f6857',
        },
        classroom: {
          blue: '#1967d2',
          green: '#1e8e3e',
          yellow: '#f9ab00',
          red: '#d93025',
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif'
        ],
      },
    },
  },
  plugins: [],
}
