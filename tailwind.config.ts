import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // VIKING KRAN Industrial Palette
        viking: {
          crimson: "#DC2626", // Warning red hazard stripes & active accents
          red: "#E53535",
          hazard: "#B91C1C",
          amber: "#D97706",   // Industrial amber rating & highlights
          gold: "#F59E0B",
          cyan: "#0284C7",    // Precision tech cyan
          steel: "#38BDF8",
          dark: {
            DEFAULT: "#0F1115",
            card: "#16181F",
            elevated: "#1D212A",
            border: "#282C37",
            subtle: "#1F232D"
          },
          light: {
            canvas: "#F4F5F8",
            panel: "#FFFFFF",
            subtle: "#EAEDF2",
            border: "#DCE1E8",
            muted: "#6B7280"
          }
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
        display: ["var(--font-display)", "Inter", "system-ui", "sans-serif"],
      },
      clipPath: {
        chamfer: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)",
        shield: "polygon(0 0, 100% 0, 100% calc(100% - 16px), 50% 100%, 0 calc(100% - 16px))",
      }
    },
  },
  plugins: [],
};
export default config;
