import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/client/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#bcdbff',
          300: '#8ec4ff',
          400: '#58a2ff',
          500: '#2f7df6',
          600: '#1a5eeb',
          700: '#1449d8',
          800: '#173caf',
          900: '#19368a',
          950: '#132354',
        },
        surface: {
          light: '#f8fafc',
          cardLight: '#ffffff',
          dark: '#0b0f17',
          panelDark: '#111827',
          cardDark: '#161f30',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
