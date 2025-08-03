/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        cursive: ['Sevillana', 'cursive'],
      },
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // Portfolio-v2 Dark Theme Colors
        'dark-bg': '#030203',
        'dark-primary': '#2A0E61',
        'dark-secondary': '#1D0B34',
        'dark-purple': {
          500: '#7042F8',
          600: '#6131E8',
          700: '#5223C7',
        },
        'dark-cyan': {
          500: '#00D4FF',
          600: '#00B8E6',
          700: '#009CC7',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'dark-gradient': 'linear-gradient(180deg, rgba(60, 8, 126, 0) 0%, rgba(60, 8, 126, 0.32) 100%), rgba(113, 47, 255, 0.12)',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s ease-out',
        'fade-in-down': 'fadeInDown 0.6s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'progress': 'progress 3s ease-out forwards',
        'spin': 'spin 1s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'button-glow': 'buttonGlow 2s ease-in-out infinite alternate',
        'button-glow-hover': 'buttonGlow 1s ease-in-out infinite alternate',
        'burning': 'burning 6s infinite',
        'purple-burning': 'purpleBurning 6s infinite',
        'border-animation': 'borderAnimation 4s infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': {
            opacity: '0',
            transform: 'translateY(30px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        fadeInDown: {
          '0%': {
            opacity: '0',
            transform: 'translateY(-30px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        scaleIn: {
          '0%': {
            opacity: '0',
            transform: 'scale(0.9)',
          },
          '100%': {
            opacity: '1',
            transform: 'scale(1)',
          },
        },
        progress: {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
        spin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        glow: {
          '0%': {
            filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.8)) drop-shadow(0 0 16px rgba(255, 255, 255, 0.6))',
          },
          '100%': {
            filter: 'drop-shadow(0 0 16px rgba(255, 255, 255, 1)) drop-shadow(0 0 24px rgba(255, 255, 255, 0.8)) drop-shadow(0 0 32px rgba(255, 255, 255, 0.6))',
          },
        },
        buttonGlow: {
          '0%': {
            boxShadow: '0 0 10px rgba(34, 197, 94, 0.6), 0 0 20px rgba(34, 197, 94, 0.4), 0 0 30px rgba(34, 197, 94, 0.2)',
          },
          '100%': {
            boxShadow: '0 0 20px rgba(34, 197, 94, 0.8), 0 0 30px rgba(34, 197, 94, 0.6), 0 0 40px rgba(34, 197, 94, 0.4)',
          },
        },
        borderAnimation: {
          'to': {
            transform: 'rotate(360deg)',
          }
        },
        burning: {
          '0%, 100%': {
            textShadow: '0px 0px 2px #fff',
          },
          '25%': {
            textShadow: '0px -1px 2px #fff, 0px -1px 5px #FF6, 0px -5px 10px #F93, 0px -10px 20px #C44',
          },
          '50%': {
            textShadow: '0px -2px 4px #fff, 0px -2px 10px #FF3, 0px -10px 20px #F90, 0px -20px 40px #C33',
          },
          '75%': {
            textShadow: '0px -1px 2px #fff, 0px -1px 5px #FF6, 0px -5px 10px #F93, 0px -10px 20px #C44',
          },
        },
        purpleBurning: {
          '0%, 100%': {
            textShadow: '0px 0px 2px #fff',
          },
          '25%': {
            textShadow: '0px -1px 2px #fff, 0px -1px 5px #B23AEE, 0px -5px 10px #8A2BE2, 0px -10px 20px #7D26CD',
          },
          '50%': {
            textShadow: '0px -2px 4px #fff, 0px -2px 10px #B23AEE, 0px -10px 20px #8A2BE2, 0px -20px 40px #7D26CD',
          },
          '75%': {
            textShadow: '0px -1px 2px #fff, 0px -1px 5px #B23AEE, 0px -5px 10px #8A2BE2, 0px -10px 20px #7D26CD',
          },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      maxWidth: {
        '8xl': '88rem',
      },
      screens: {
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
        // Mobile optimized sizes
        'mobile-xs': ['0.6875rem', { lineHeight: '0.875rem' }], // 11px
        'mobile-sm': ['0.8125rem', { lineHeight: '1.125rem' }], // 13px
        'mobile-base': ['0.9375rem', { lineHeight: '1.375rem' }], // 15px
        'mobile-lg': ['1.0625rem', { lineHeight: '1.5rem' }], // 17px
        'mobile-xl': ['1.1875rem', { lineHeight: '1.625rem' }], // 19px
      },
    },
  },
  plugins: [],
}