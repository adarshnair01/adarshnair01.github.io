/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#faf8f5",
        card: "#ffffff",
        ink: "#15171c",
        body: "#3b404a",
        muted: "#6b7280",
        line: "#e6e2da",
        accent: "#2446c6",
        "accent-ink": "#1a3596",
        "accent-soft": "#edf0fb",
        moss: "#1f7a5a",
      },
      maxWidth: { page: "1180px" },
      boxShadow: {
        card: "0 1px 2px rgba(21,23,28,.04), 0 8px 24px -12px rgba(21,23,28,.12)",
        lift: "0 2px 4px rgba(21,23,28,.05), 0 24px 48px -20px rgba(21,23,28,.22)",
      },
    },
    fontFamily: {
      serif: ['"Newsreader"', 'Georgia', 'serif'],
      sans: ['"Inter"', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  },
  plugins: [],
}
