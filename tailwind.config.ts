import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        text: 'var(--text)',
        muted: 'var(--muted)',
        accent: 'var(--accent-ink)',
        week: 'var(--week)',
        month: 'var(--month)',
        line: 'var(--line)',
      },
    },
  },
  plugins: [],
} satisfies Config;
