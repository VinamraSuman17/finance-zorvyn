/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        finance: {
          income: '#10b981', // Emerald-500
          expense: '#ef4444', // Red-500
          balance: '#3b82f6', // Blue-500
          dark: '#1e293b',    // Slate-800
        }
      }
    },
  },
  plugins: [],
}
