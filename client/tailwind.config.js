/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4ff',
          100: '#dce6ff',
          200: '#bed0ff',
          300: '#93afff',
          400: '#6485ff',
          500: '#3d5bff',
          600: '#1e36f5',
          700: '#1626e1',
          800: '#1920b6',
          900: '#1b218f',
          950: '#121460',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
