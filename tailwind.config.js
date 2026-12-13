/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#150089',
        'primary-dark': '#0f0066',
        secondary: '#20ce41',
      },
    },
  },
  plugins: [],
};