/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette principale dorée et tons chauds
        primary: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b', // Or principal
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        secondary: {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#ec4899', // Rose doré
          600: '#db2777',
          700: '#be185d',
          800: '#9d174d',
          900: '#831843',
        },
        warm: {
          50: '#fefaf5',
          100: '#fdf4e7',
          200: '#fae8c8',
          300: '#f6d5a0',
          400: '#f0b870',
          500: '#ea9a47', // Caramel chaleureux
          600: '#d97b2a',
          700: '#b8621f',
          800: '#94501d',
          900: '#78421b',
        },
        cream: {
          50: '#fffef7',
          100: '#fffbeb',
          200: '#fef7d3',
          300: '#fdeaa7',
          400: '#fbda74',
          500: '#f8c842', // Crème dorée
          600: '#eab308',
          700: '#ca8a04',
          800: '#a16207',
          900: '#854d0e',
        }
      },
      backgroundImage: {
        'warm-gradient': 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #f59e0b 100%)',
        'luxury-gradient': 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 25%, #fcd34d 50%, #f59e0b 75%, #d97706 100%)',
        'sunset-gradient': 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 25%, #fbbf24 50%, #ea9a47 75%, #d97706 100%)',
      },
      fontFamily: {
        'luxury': ['Playfair Display', 'serif'],
        'elegant': ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}