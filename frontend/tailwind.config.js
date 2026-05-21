/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: '#09090e',
          card: '#12121e',
          indigo: '#6366f1',
          indigoHover: '#4f46e5',
          pink: '#ec4899',
          pinkHover: '#db2777',
          border: 'rgba(255, 255, 255, 0.06)',
          textMuted: '#8b8b9f'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['Fira Code', 'Courier New', 'monospace']
      }
    },
  },
  plugins: [],
}
