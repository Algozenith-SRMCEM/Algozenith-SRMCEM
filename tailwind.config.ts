import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#080F1F", 2: "#111D32", card: "#17243A" },
        brand: { DEFAULT: "#2563EB", dark: "#1D4ED8" },
        cyan: { brand: "#06B6D4" },
        surface: "#F8FAFC",
        ink: "#111827",
        mute: "#94A3B8",
        line: "#E2E8F0",
      },
      fontFamily: {
        heading: ["var(--font-manrope)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      },
      animation: { floaty: "floaty 6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
