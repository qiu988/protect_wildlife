import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f1f8f4',
          100: '#dcefe2',
          500: '#2f7d52',
          600: '#256443',
          700: '#1d4f36',
        },
      },
    },
  },
  plugins: [],
};

export default config;
