import type { Config } from "tailwindcss";
import type { PluginAPI } from 'tailwindcss/types/config';

const config: Config = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/bootcamp/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)', 'Georgia', 'ui-serif', 'serif'],
        serif: ['var(--font-serif)'],
        mono: ['var(--font-mono)'],
      },
      colors: {
        app: {
          bg: 'hsl(var(--color-bg))',
          'bg-subtle': 'hsl(var(--color-bg-subtle))',
          surface: 'hsl(var(--color-surface))',
          primary: 'hsl(var(--color-primary))',
          'primary-soft': 'hsl(var(--color-primary-soft))',
          accent: 'hsl(var(--color-accent))',
          'accent-soft': 'hsl(var(--color-accent-soft))',
          text: 'hsl(var(--color-text))',
          heading: 'hsl(var(--color-text-heading))',
          muted: 'hsl(var(--color-muted))',
          border: 'hsl(var(--color-border))',
        },
        brand: {
          green: '#34d399',
          'green-dark': '#29a07a',
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '2rem',
        lg: '4rem',
        xl: '5rem',
        '2xl': '6rem',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
        '3xl': '1680px',
      },
      },
      screens: {
        '@3xl': '1680px',
        '@lg': '1024px',
        '@max-lg': {'max': '1023px'},
        '@min-105r': '105rem',
      },
      gridTemplateColumns: {
        'subgrid': 'subgrid',
      },
      spacing: {
        '84': '21rem',
        '430': '430px',
      },
      aspectRatio: {
        '802/3302': '802 / 3302',
        '1456/3536': '1456 / 3536',
        '1076/3216': '1076 / 3216',
      },
      lineHeight: {
        '14': 'calc(var(--spacing) * 14)',
      },
      fontSize: {
        '2.5xl': '2.5rem',
      },
    }
  },
  plugins: [
    require("tailwindcss-animate"),
    require('@tailwindcss/container-queries'),
    function({ addBase, theme }: PluginAPI) {
      addBase({
        '*, ::before, ::after': {
          borderWidth: '0',
          borderStyle: 'solid',
          borderColor: theme('borderColor.DEFAULT', 'currentColor'),
        },
        '::before, ::after': {
          '--tw-content': '""',
        },
        '@media (min-width: 105rem)': {
          '.min-\\[105rem\\]\\:-rotate-90': {
            transform: 'rotate(-90deg)',
          },
        },
      });
    },
  ],
} satisfies Config;

export default config;
