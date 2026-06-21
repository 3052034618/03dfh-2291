/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        champagne: {
          50: '#FBF7F0',
          100: '#F5EDE0',
          200: '#EBDCC1',
          300: '#DFC8A0',
          400: '#D4B480',
          500: '#C9A96E',
          600: '#B8955E',
          700: '#9A7A4B',
          800: '#7C623C',
          900: '#5E4A2D',
        },
        rose: {
          50: '#FDF2F0',
          100: '#F5E6E0',
          200: '#EED9D1',
        },
        mint: {
          50: '#EDFAF7',
          100: '#D5F3EC',
          200: '#A8E6D9',
          300: '#7BD9C6',
          400: '#5BB5A2',
          500: '#3D9B88',
          600: '#2E7A6C',
        },
        coral: {
          50: '#FEF2F3',
          100: '#FDE5E7',
          200: '#F9BCC1',
          300: '#F0949B',
          400: '#E8636F',
          500: '#D44050',
          600: '#B02E3E',
        },
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"Noto Sans"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        'pill': '9999px',
      },
      boxShadow: {
        'card': '0 2px 12px rgba(201, 169, 110, 0.08)',
        'card-hover': '0 4px 20px rgba(201, 169, 110, 0.15)',
        'gold': '0 4px 16px rgba(201, 169, 110, 0.25)',
      },
    },
  },
  plugins: [],
};
