/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        bg: "#0f0f13",
        surface: "#17171e",
        card: "#1e1e28",
        border: "#2a2a38",
        accent: "#f0c040",
        accentDim: "#c49a20",
        muted: "#6b6b80",
        text: "#e8e8f0",
        textDim: "#9090a8",
        danger: "#ff5e6c",
        success: "#4ade80",
        info: "#60a5fa",
      },
    },
  },
  plugins: [],
}
