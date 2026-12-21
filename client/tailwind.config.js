/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Breakpoints match the QA matrix: 320 / 375 / 390 / 430 mobile, 768 tablet,
    // 1024 laptop, 1280 desktop, 1440 large desktop.
    screens: {
      xs: '430px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        ivory: '#F7F6F2',
        charcoal: '#171717',
        muted: '#666666',
        violet: { DEFAULT: '#7258F5', soft: '#EFECFE' },
        blue: { DEFAULT: '#3978F6', soft: '#E8F0FE' },
        line: '#E5E2DC',
        night: '#101114',
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Fluid editorial scale. Each step stays readable at 320px.
        'display-xl': ['clamp(3.25rem, 9vw + 0.5rem, 8.5rem)', { lineHeight: '0.95', letterSpacing: '-0.025em' }],
        'display-lg': ['clamp(2.5rem, 5.5vw + 0.5rem, 5.5rem)', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'display-md': ['clamp(2rem, 3.5vw + 0.5rem, 3.5rem)', { lineHeight: '1.05', letterSpacing: '-0.015em' }],
        eyebrow: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.14em' }],
      },
      maxWidth: { page: '1280px' },
      borderRadius: { DEFAULT: '2px', sm: '2px', md: '4px', lg: '6px' },
      spacing: { section: 'clamp(4.5rem, 10vw, 9rem)' },
      transitionTimingFunction: { editorial: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
