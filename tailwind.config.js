/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wave: {
          50: '#f9f7f2', // Very light gold/beige
          100: '#f0ebd8',
          200: '#e2d6b5',
          300: '#d1bd8e',
          500: '#b49a66', // MAIN GOLD
          600: '#967d4d', // Darker Gold
          700: '#75603a',
          800: '#181b1c', // MAIN DARK (Requested Black)
          900: '#0f1112',
        }
      }
    },
  },
  plugins: [],
}