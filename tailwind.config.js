/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 12px 35px rgba(15, 45, 65, 0.09)',
      },
    },
  },
  plugins: [],
}