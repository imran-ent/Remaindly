/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#F8F9FA',
        charcoal: '#0F1115',
        card: '#FFFFFF',
        slatecard: '#181B22',
        hairline: '#E9EDF2',
        slateborder: '#262A34',
        ink: '#151922',
        mist: '#8A93A5',
        brand: '#10B981',
        gold: '#F59E0B',
        coral: '#EF4444',
      },
    },
  },
  plugins: [],
};
