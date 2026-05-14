/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#020617", // Dark navy
        primary: "#06b6d4",    // Cyan
        secondary: "#14b8a6",  // Teal
        accent: "#2dd4bf",     // Bright teal
        card: "rgba(15, 23, 42, 0.7)",
      },
      backgroundImage: {
        'hud-gradient': 'radial-gradient(circle at center, #0f172a 0%, #020617 100%)',
      },
    },
  },
  plugins: [],
}
