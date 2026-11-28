/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        youshop: {
          navy: '#0D254C',
          navyDeep: '#091B38',
          navyCard: '#123163',
          lime: '#8CE600',
          limeBright: '#9AF50A',
          canvas: '#F4F5F0',
          ink: '#0F172A',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
