import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}',
    '../ui/src/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        border: 'var(--color-line)',
        input: 'var(--color-line)',
        ring: 'var(--color-blue-glow)',
        background: 'var(--color-bg)',
        foreground: 'var(--color-text)',
        primary: {
          DEFAULT: 'var(--color-blue-glow)',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: 'var(--color-gold)',
          foreground: 'var(--color-bg-deep)',
        },
        destructive: {
          DEFAULT: 'var(--color-error)',
          foreground: 'var(--color-bg-deep)',
        },
        muted: {
          DEFAULT: 'var(--color-bg-soft)',
          foreground: 'var(--color-text-dim)',
        },
        accent: {
          DEFAULT: 'var(--color-gold)',
          foreground: 'var(--color-bg-deep)',
        },
      },
      borderRadius: {
        lg: 'var(--radius-card)',
        md: 'var(--radius-md)',
        sm: 'var(--radius-sm)',
        full: 'var(--radius-full)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-ui)'],
        mono: ['var(--font-mono)'],
      },
      fontSize: {
        xs: ['var(--text-xs)', { lineHeight: 'var(--leading-normal)', letterSpacing: 'var(--tracking-wide)' }],
        sm: ['var(--text-sm)', { lineHeight: 'var(--leading-normal)', letterSpacing: 'var(--tracking-normal)' }],
        base: ['var(--text-base)', { lineHeight: 'var(--leading-relaxed)', letterSpacing: 'var(--tracking-normal)' }],
        lg: ['var(--text-lg)', { lineHeight: 'var(--leading-relaxed)', letterSpacing: 'var(--tracking-normal)' }],
        xl: ['var(--text-xl)', { lineHeight: 'var(--leading-snug)', letterSpacing: 'var(--tracking-tight)' }],
        '2xl': ['var(--text-2xl)', { lineHeight: 'var(--leading-tight)', letterSpacing: 'var(--tracking-tight)' }],
        '3xl': ['var(--text-3xl)', { lineHeight: 'var(--leading-tight)', letterSpacing: 'var(--tracking-tighter)' }],
        '4xl': ['var(--text-4xl)', { lineHeight: 'var(--leading-tight)', letterSpacing: 'var(--tracking-tighter)' }],
        '5xl': ['var(--text-5xl)', { lineHeight: 'var(--leading-none)', letterSpacing: 'var(--tracking-tighter)' }],
      },
      spacing: {
        '0': 'var(--space-0)',
        '1': 'var(--space-1)',
        '2': 'var(--space-2)',
        '3': 'var(--space-3)',
        '4': 'var(--space-4)',
        '5': 'var(--space-5)',
        '6': 'var(--space-6)',
        '7': 'var(--space-7)',
        '8': 'var(--space-8)',
        '9': 'var(--space-9)',
        '10': 'var(--space-10)',
        '12': 'var(--space-12)',
        '14': 'var(--space-14)',
        '16': 'var(--space-16)',
        '20': 'var(--space-20)',
        '24': 'var(--space-24)',
      },
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-md)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
        '2xl': 'var(--shadow-2xl)',
        blue: 'var(--shadow-blue-md)',
        gold: 'var(--shadow-gold-md)',
      },
      transitionDuration: {
        fast: '120ms',
        DEFAULT: '250ms',
        slow: '400ms',
        slower: '600ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'var(--ease-in-out)',
        spring: 'var(--ease-spring)',
        bounce: 'var(--ease-bounce)',
      },
      zIndex: {
        base: 'var(--z-base)',
        dropdown: 'var(--z-dropdown)',
        sticky: 'var(--z-sticky)',
        fixed: 'var(--z-fixed)',
        'modal-backdrop': 'var(--z-modal-backdrop)',
        modal: 'var(--z-modal)',
        popover: 'var(--z-popover)',
        tooltip: 'var(--z-tooltip)',
        toast: 'var(--z-toast)',
      },
    },
  },
  plugins: [],
};

export default config;