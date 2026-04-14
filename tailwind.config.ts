import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // El Bunker palette: dark concrete + neon accents
        bunker: {
          bg: "#0b0b0f",
          panel: "#15151c",
          border: "#26262f",
          text: "#e8e8ef",
          muted: "#8a8a99",
          accent: "#f6ff4d", // toxic yellow
          accentAlt: "#ff3d6e", // hot pink
          ok: "#4ade80",
          bad: "#f87171",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
