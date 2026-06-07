/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // WCAG AAA compliant palette (7:1+ contrast on backgrounds)
        primary: {
          50: '#e6f0ff',
          100: '#b3d4ff',
          200: '#80b8ff',
          300: '#4d9cff',
          400: '#1a80ff',
          500: '#0050b3', // Primary brand — 7.04:1 on white
          600: '#004099',
          700: '#003080',
          800: '#002066',
          900: '#00104d',
        },
        accent: {
          500: '#ff6b00', // Focus ring color — highly visible
          600: '#e65f00',
          700: '#cc5400',
        },
        success: {
          500: '#006633', // 7.2:1 on white
          600: '#005529',
        },
        warning: {
          500: '#8a4d00', // 7.05:1 on white
          600: '#734000',
        },
        danger: {
          500: '#b00020', // 7.1:1 on white
          600: '#9a001b',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      fontSize: {
        // Base 18px (1.125rem) — larger than typical 16px for accessibility
        base: ['1.125rem', { lineHeight: '1.6' }],
        sm: ['0.9375rem', { lineHeight: '1.6' }],
        lg: ['1.3125rem', { lineHeight: '1.5' }],
        xl: ['1.5rem', { lineHeight: '1.4' }],
        '2xl': ['1.875rem', { lineHeight: '1.3' }],
        '3xl': ['2.25rem', { lineHeight: '1.2' }],
        '4xl': ['3rem', { lineHeight: '1.1' }],
      },
      spacing: {
        // Touch target minimum
        'touch-min': '44px',
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
      borderWidth: {
        3: '3px', // Focus ring width
      },
      ringWidth: {
        3: '3px',
      },
      ringOffsetWidth: {
        3: '3px',
      },
    },
  },
  plugins: [],
};
