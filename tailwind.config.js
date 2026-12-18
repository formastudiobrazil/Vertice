/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Poppins', 'sans-serif'] },
      colors: {
        brand: { DEFAULT: '#FF6A00', hover: '#E85F00', deep: '#AB4700', soft: '#FFF3EB', border: '#FFD9BF' },
        ink: '#1A1A1A',
        muted: '#7A7470',
        line: '#E9E8E8',
        page: '#F4F2EF',
        card: '#FDFCFB',
        ok: '#16A34A',
        warn: '#D97706',
        bad: '#DC2626',
        dk: { bg: '#0D0A06', card: '#1A1714', soft: '#241F1A', line: '#2E2822', text: '#F5F2EE' },
      },
    },
  },
  plugins: [],
}
