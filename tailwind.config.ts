import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        /* ── shadcn/ui semantic tokens ── */
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        /* ── Tavola brand literals (for editorial / login use) ── */
        terra: {
          DEFAULT: 'rgb(178 78 49 / <alpha-value>)',
          dark: 'rgb(143 59 34 / <alpha-value>)',
        },
        olive: {
          DEFAULT: 'rgb(107 120 64 / <alpha-value>)',
          dark: 'rgb(78 90 44 / <alpha-value>)',
        },
        espresso: {
          DEFAULT: 'rgb(35 20 7 / <alpha-value>)',
          mid: 'rgb(74 48 32 / <alpha-value>)',
        },
        cream: 'rgb(243 235 218 / <alpha-value>)',
        'warm-white': 'rgb(250 247 241 / <alpha-value>)',
        'main-bg': 'rgb(240 232 214 / <alpha-value>)',
        'card-bg': 'rgb(255 252 247 / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        script: ['var(--font-script)', 'cursive'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}

export default config
