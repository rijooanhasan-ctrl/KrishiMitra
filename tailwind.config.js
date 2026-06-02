/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0B150C',       // High-contrast near black
          forest: '#1E3F20',     // Premium deep green
          leaf: '#15803d',       // Vibrant leaf green
          lightgreen: '#e8f5e9', // Very soft green tint
          clay: '#B45309',       // Deep amber/brown soil tone
          sand: '#fef3c7',       // Warm soil/sand background
          sky: '#0284c7',        // Water/Rain blue
          cream: '#F9FBF7',      // Primary warm-white screen background
          cardBg: '#FFFFFF',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      minHeight: {
        'touch': '48px',        // Safe touch targets
      },
      minWidth: {
        'touch': '48px',
      }
    },
  },
  plugins: [],
}
