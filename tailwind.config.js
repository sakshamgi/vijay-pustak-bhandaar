/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#4F46E5',
          600: '#4338CA',
          700: '#3730A3',
          800: '#26235E',
          900: '#1B1D42',
          950: '#11132B',
        },
        accent: {
          50: '#FEF2F2',
          200: '#FECACA',
          500: '#DC2626',
          600: '#C42820',
          700: '#A31D17',
        },
        saffron: {
          100: '#FEF3C7',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        surface: {
          canvas: '#F6F7FB',
          card: '#FFFFFF',
          soft: '#F1F3F9',
          border: '#E5E7EF',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Raleway', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(27, 29, 66, 0.05)',
        'card-hover': '0 14px 32px rgba(27, 29, 66, 0.11)',
        nav: '0 2px 14px rgba(27, 29, 66, 0.07)',
        drawer: '-12px 0 40px rgba(17, 19, 43, 0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(16px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-right': 'slide-in-right 0.32s cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-in': 'toast-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
