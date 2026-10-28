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
      },
    },
  },
  plugins: [],
};

export default config;
