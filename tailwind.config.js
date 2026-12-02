/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07080c",
        paper: "#f4efe6",
        soft: "#cfc9bf",
        muted: "#9c968c",
        dim: "#6f6a62",
        amber: "#ffb000",
        cyan: "#3fd7ff",
        card: "#12141b",
      },
    },
    fontFamily: {
      sans: ['"Inter"', 'system-ui', 'sans-serif'],
      display: ['"Anton"', '"Impact"', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  },
  plugins: [],
}
