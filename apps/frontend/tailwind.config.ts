import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: 'var(--card-bg)',
        primary: {
          DEFAULT: '#5A826B',
          dark: '#486B57',
          light: '#729B84',
        },
        sage: {
          50: '#F4F7F5',
          100: '#E5EDE7',
          200: '#C9DBCF',
          300: '#A9C4B2',
          400: '#84A890',
          500: '#638C72',
          600: '#4E715B',
          700: '#3D5747',
          800: '#2D3F34',
          900: '#1D2A22',
        },
        cream: {
          50: '#FCFDFB',
          100: '#FAFBF8',
          200: '#F5F7F3',
          300: '#EFEFEA',
        },
        eucalyptus: '#7EA290',
        mist: '#DDE7E1',
      },
    },
  },
  plugins: [],
};
export default config;