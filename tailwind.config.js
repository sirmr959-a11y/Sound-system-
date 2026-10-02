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
        studio: {
          bg: "#0B0B0E",
          card: "#141419",
          hover: "#1A1A22",
          border: "#23232E",
          text: "#E2E8F0",
          muted: "#94A3B8",
          accent: "#6366F1",
          trackVocal: "#EC4899",
          trackGuitar: "#3B82F6",
          trackBass: "#8B5CF6",
          trackDrums: "#10B981",
        }
      }
    },
  },
  plugins: [],
}
