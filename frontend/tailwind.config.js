/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primaryBlue: '#0A4D8C',
        medicalTeal: '#00A6B4',
        hospitalBg: '#F7FBFF',
        successGreen: '#16A34A',
        warningGold: '#F59E0B',
        errorRed: '#DC2626',
        darkSlate: '#0F172A',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
