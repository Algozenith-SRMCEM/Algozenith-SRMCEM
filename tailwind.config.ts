import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#060B16", 2: "#0D1526", card: "#121E33" },
        brand: { DEFAULT: "#2563EB", dark: "#1D4ED8" },
        cyan: { brand: "#06B6D4" },
        surface: "#F7F9FC",
        ink: "#0F172A",
        mute: "#64748B",
        line: "#E2E8F0",
      },
      fontFamily: {
        heading: ["var(--font-manrope)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
