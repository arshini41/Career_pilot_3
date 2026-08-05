/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: "#05070c",
          900: "#0b0f19",
          800: "#161d30",
          700: "#222c47",
          600: "#2e3b5e",
        },
        brand: {
          50: "#f0fdf4",
          100: "#dcfce7",
          500: "#10b981", // Emerald accent
          600: "#059669",
          700: "#047857",
        },
        indigo: {
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        }
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "system-ui", "-apple-system", "sans-serif"],
      }
    },
  },
  plugins: [],
}
