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
          DEFAULT: '#8B5CF6',
          dark: '#7C3AED',
        },
        sage: {
          DEFAULT: '#6B9E78',
        },
        ocean: '#3B82F6',
        mountain: '#4B5563',
      },
    },
  },
  plugins: [],
};
export default config;