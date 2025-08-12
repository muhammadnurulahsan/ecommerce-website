import { breakpoints } from './src/lib/theme/breakpoints';
import plugin from 'tailwindcss/plugin';

const scrollbarHide = plugin(function ({ addUtilities }) {
  addUtilities(
    {
      '.scrollbar-hide': {
        /* IE and Edge */
        '-ms-overflow-style': 'none',

        /* Firefox */
        'scrollbar-width': 'none',

        /* Safari and Chrome */
        '&::-webkit-scrollbar': {
          display: 'none',
        },
      },

      '.scrollbar-default': {
        /* IE and Edge */
        '-ms-overflow-style': 'auto',

        /* Firefox */
        'scrollbar-width': 'auto',

        /* Safari and Chrome */
        '&::-webkit-scrollbar': {
          display: 'block',
        },
      },
    },
    ['responsive'],
  );
});

/** @type {import('tailwindcss').Config} */
const config = {
  important: '#__next',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    screens: {
      sm: `${breakpoints.values.sm}px`,
      md: `${breakpoints.values.md}px`,
      lg: `${breakpoints.values.lg}px`,
      xl: `${breakpoints.values.xl}px`,
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-roboto)'],
      },
      keyframes: {
        'accordion-down': {
          from: { height: 0 },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: 0 },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.3s ease-out',
        'accordion-up': 'accordion-up 0.3s ease-out',
      },
      colors: {
        'primary-main': '#5F59FF',
        'primary-dark': '#3733AA',
        'warning-main': '#FF8A00',
        'error-main': '#F45351',
        'error-dark': '#AF0200',
        'text-primary': '#333E5C',
        'text-secondary': '#96A2C1',
        'success-main': '#00D000',
        'success-dark': '#388e3c',
        'grey-light': '#F6F9FF',
        // 'grey-main': '#EAECF4', // @deprecated
        'grey-main': '#E3E5EF',
        'grey-dark': '#96A2C1',
        'grey-black': '#1A1F2F',
      },
      boxShadow: {
        card: '0px 0.50086px 6.63642px 0px rgba(0, 0, 0, 0.02), 0px 4px 53px 0px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography'), scrollbarHide],
};
module.exports = config;
