import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark': {
          '900': '#0A0A0B',
          '800': '#1A1A1E',
          '700': '#2C2C34',
          '600': '#3A3A42',
          '500': '#454550',
          '400': '#5A5A64',
        },
        'gold': {
          '500': '#C9A84C',
          '400': '#D4B860',
          '600': '#B89A3F',
        },
        'gray': {
          '900': '#111111',
          '800': '#1A1A1A',
          '700': '#2B2B2B',
          '600': '#3D3D3D',
          '500': '#505050',
          '400': '#6B6B6B',
          '300': '#858585',
          '200': '#BFBFBF',
          '100': '#E8E8EC',
          '50': '#F5F5F5',
        },
      },
      fontFamily: {
        'heading': '"DM Sans", sans-serif',
        'body': '"Inter", sans-serif',
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem',
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
      },
      spacing: {
        '4': '1rem',
        '6': '1.5rem',
        '8': '2rem',
      },
      borderRadius: {
        'xs': '0.375rem',
        'sm': '0.5rem',
        'md': '0.625rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        'card': '0 4px 6px rgba(0, 0, 0, 0.1)',
        'gold': '0 0 16px rgba(201, 168, 76, 0.2)',
        'gold-lg': '0 0 32px rgba(201, 168, 76, 0.3)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9A84C 0%, #D4B860 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
