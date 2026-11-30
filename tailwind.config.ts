import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#08172E", 900: "#0B2447", 800: "#12345F", 700: "#1B4678", 600: "#2A5A94" },
        sky: { 50: "#F3F7FD", 100: "#E6EEFA", 200: "#CFDDF3", 300: "#AFC6EA", 500: "#3B78D8" },
        paper: "#F7F8FA",
        mark: "#FFE9A8", // the "highlighter" used on cited passages: askora AI's signature detail
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
