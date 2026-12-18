/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        stage: "#07090d",
        "stage-glow": "#101631",
        glass: "rgba(12,15,24,0.7)",
        text: "#e8ebf3",
        soft: "#aab2c5",
        muted: "#8b93a7",
        faint: "#5d6477",
        line: "rgba(255,255,255,0.08)",
        accent: "#5b7cff",
        light: "#8ea2ff",
        genai: "#6d8bff",
        reco: "#34d399",
        forecast: "#f5a524",
        mmm: "#c084fc",
        research: "#94a3b8",
      },
      maxWidth: { page: "1240px" },
      boxShadow: {
        glass: "inset 0 1px 0 rgba(255,255,255,0.06), 0 24px 60px -30px rgba(0,0,0,0.8)",
      },
    },
    fontFamily: {
      display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
      sans: ['"Inter"', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  },
  plugins: [],
}
