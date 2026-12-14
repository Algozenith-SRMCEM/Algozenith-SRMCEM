import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0F1F1A", 2: "#162A24", card: "#1A322B" },
        brand: { DEFAULT: "#C9F558", dark: "#B7E642" },
        cyan: { brand: "#C9F558" },
        sky: { brand: "#C6C9FF" },
        surface: "#F5F2EA",
        ink: "#0F1F1A",
        mute: "#52605B",
        line: "#D4D7D6",
      },
      fontFamily: {
        heading: ["var(--font-eczar)", "Georgia", "serif"],
        sans: ["var(--font-mukta)", "system-ui", "sans-serif"],
        ui: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "brutal-sm": "2px 2px 0 #0F1F1A",
        brutal: "3px 3px 0 #0F1F1A",
        "brutal-lg": "5px 5px 0 #0F1F1A",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
