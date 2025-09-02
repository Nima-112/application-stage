import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        secondary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c6d2ff',
          300: '#a3b3ff',
          400: '#7c86ff',
          500: '#615fff',
          600: '#4f39f6',
          700: '#432dd7',
          800: '#372aac',
          900: '#312c85',
          950: '#1e1a4d',
        },
        primary: {
           50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6ff',
          300: '#c4b4ff',
          400: '#a684ff',
          500: '#8e51ff',
          600: '#7f22fe',
          700: '#7f22fe',
          800: '#5d0ec0',
          900: '#4d179a',
          950: '#2f0d68',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)'],
        mono: ['var(--font-geist-mono)'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
};

export default config;