/** @type {import('tailwindcss').Config} */
// Colours mirror the CSS variables in src/styles/fonts.css. See DESIGN.md.
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        night: '#12161a',
        'night-2': '#1b1f22',
        chalk: '#f3f1ea',
        muted: '#9aa3a9',
        rim: '#2f363c',
        sign: '#fbfaf5',
        ink: '#14171a',
        signal: '#c8202c',
        dusk: '#e9a572',
      },
      fontFamily: {
        display: ['Shoulders', 'Impact', 'sans-serif'],
        sans: ['Hanken', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
