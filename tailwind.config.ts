import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F3EEE5",
        night: "#151515",
        ink: "#111111",
        "ks-sun": { DEFAULT: "#F2B705", light: "#FFE9A8", ink: "#3A2A00" },
        "ks-rose": { DEFAULT: "#F25C8A", light: "#FFD6E0", ink: "#4A0F24" },
        "ks-sky": { DEFAULT: "#2D7FF9", light: "#CDEBFF", ink: "#06264F" },
        "ks-leaf": { DEFAULT: "#3FB950", light: "#D8F5C9", ink: "#0E3A12" },
        "ks-grape": { DEFAULT: "#7B4DFF", light: "#E6DAFF", ink: "#24124F" },
        "ks-ember": { DEFAULT: "#FF5A1F", light: "#FFE1D3", ink: "#3B1203" },
        // Q Man Hair Club (/qman) — değerler components/qman/qman.css içindeki değişkenlerden gelir
        q: {
          bg: "hsl(var(--q-bg) / <alpha-value>)",
          surface: "hsl(var(--q-surface) / <alpha-value>)",
          raised: "hsl(var(--q-raised) / <alpha-value>)",
          line: "hsl(var(--q-line) / <alpha-value>)",
          "line-soft": "hsl(var(--q-line-soft) / <alpha-value>)",
          fg: "hsl(var(--q-fg) / <alpha-value>)",
          muted: "hsl(var(--q-muted) / <alpha-value>)",
          subtle: "hsl(var(--q-subtle) / <alpha-value>)",
          red: "hsl(var(--q-red) / <alpha-value>)",
          "red-dark": "hsl(var(--q-red-dark) / <alpha-value>)",
          "red-tint": "hsl(var(--q-red-tint) / <alpha-value>)",
          blue: "hsl(var(--q-blue) / <alpha-value>)",
        },
      },
      fontFamily: {
        "q-display": ["var(--font-q-display)", "Georgia", "serif"],
        "q-sans": ["var(--font-q-sans)", "Helvetica Neue", "Arial", "sans-serif"],
        "q-mono": ["var(--font-q-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
