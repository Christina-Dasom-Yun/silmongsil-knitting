/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FFFFF0',
        'indie-pink': '#FFB6C1',
        'light-beige': '#F5E6D3',
        'warm-cream': '#FFF8E7',
        'soft-coral': '#FFD4D4',
        'dusty-rose': '#E8C4C4',
        // 뜨개 노트 디자인
        ink: { DEFAULT: '#5D4037', soft: '#75503F', dark: '#4E342E' },
        paper: { DEFAULT: '#FFFDF8', kraft: '#FFF6EC', ground: '#FBF0DE' },
        line: { DEFAULT: '#DCC3B0', soft: '#EBD5C3', strong: '#CDAE9B' },
        rose: { pale: '#FDE6E3', light: '#F8C9C8', DEFAULT: '#F2A3A3', deep: '#D9656B', ink: '#8A3B43' },
        cocoa: '#6D4C41',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      fontFamily: {
        sans: ['Pretendard', 'system-ui', 'sans-serif'],
        jua: ['Jua', 'Pretendard', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
