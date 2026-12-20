import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#4A6D8E", 2: "#55799B", card: "#3E5D7B" },
        brand: { DEFAULT: "#AACDDC", dark: "#93BCCF" },
        cyan: { brand: "#AACDDC" },
        sky: { DEFAULT: "#AACDDC" },
        surface: "#F3E3D0",
        ink: "#283947",
        mute: "#4E606E",
        line: "#D2C4B4",
        background: "#F3E3D0",
        foreground: "#283947",
        card: { DEFAULT: "#FFFFFF", foreground: "#283947" },
        muted: { DEFAULT: "#D2C4B4", foreground: "#4E606E" },
        border: "#D2C4B4",
        ring: "#55799B",
        chart: {
          1: "#4A6D8E",
          2: "#81A6C6",
          3: "#AACDDC",
          4: "#8D7D6D",
          5: "#283947",
        },
      },
      fontFamily: {
        heading: ["var(--font-eczar)", "Georgia", "serif"],
        sans: ["var(--font-mukta)", "system-ui", "sans-serif"],
        ui: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "brutal-sm": "2px 2px 0 #283947",
        brutal: "3px 3px 0 #283947",
        "brutal-lg": "5px 5px 0 #283947",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
