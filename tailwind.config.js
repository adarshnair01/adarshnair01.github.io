/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--primary) / <alpha-value>)",
        secondary: "rgb(var(--secondary) / <alpha-value>)",
        background: "rgb(var(--bg-primary) / <alpha-value>)",
        "background-secondary": "rgb(var(--bg-secondary) / <alpha-value>)",
        "text-main": "rgb(var(--text-main) / <alpha-value>)",
        "text-muted": "rgb(var(--text-muted) / <alpha-value>)",

        // Manga & Anime Palette
        ink: "#111115",
        "ink-soft": "#1b1b24",
        "panel-grey": "#323644",
        "panel-grey-light": "#464b5d",
        paper: "#f7f3e9",
        "paper-card": "#fffdf8",
        "paper-tone": "#eae3d2",
        crimson: "#e62429",
        "crimson-deep": "#b0151a",
        "manga-gold": "#ffbe0b",
        "aura-cyan": "#00c2ff",
        "aura-emerald": "#10b981",

        // Legacy color aliases kept for mini-games
        night: "#0e1118",
        "night-soft": "#161b26",
        "night-card": "#1d2433",
        holly: "#e62429",
        "holly-deep": "#b0151a",
        pine: "#10b981",
        "pine-deep": "#047857",
        gold: "#ffbe0b",
        "gold-deep": "#c78b00",
        snow: "#fffdf8",
        frost: "#7dd3fc",
        cream: "#f7f3e9",
        "cream-ink": "#111115",
      },
      boxShadow: {
        manga: "6px 6px 0px #111115",
        "manga-sm": "4px 4px 0px #111115",
        "manga-lg": "10px 10px 0px #111115",
        "manga-red": "6px 6px 0px #e62429",
        "manga-gold": "6px 6px 0px #ffbe0b",
        "manga-cyan": "6px 6px 0px #00c2ff",
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        'spin-slow': 'spin 36s linear infinite',
        'float-slow': 'floatSlow 4.5s ease-in-out infinite',
        'marquee': 'marquee 28s linear infinite',
        'pulse-fast': 'pulse 1.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(18px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      }
    },
    fontFamily: {
      sans: ['"Nunito"', '"Noto Sans JP"', 'sans-serif'],
      body: ['"Nunito"', '"Noto Sans JP"', 'sans-serif'],
      display: ['"Space Grotesk"', '"Noto Sans JP"', 'sans-serif'],
      manga: ['"Bangers"', '"Noto Sans JP"', 'cursive'],
      script: ['"Bangers"', 'cursive'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  },
  plugins: [],
}
