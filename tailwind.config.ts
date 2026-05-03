import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-space-mono)", "monospace"],
        display: ["var(--font-syne)", "sans-serif"],
      },
      colors: {
        bg: {
          DEFAULT: "#06080f",
          secondary: "#0d1117",
          tertiary: "#111827",
          surface: "#131c2e",
          surface2: "#192236",
        },
        accent: {
          DEFAULT: "#00c8ff",
          blue: "#0091ff",
          purple: "#7c3aed",
        },
        risk: {
          safe: "#00e676",
          unknown: "#ffd600",
          suspicious: "#ff6d00",
          high: "#ff1744",
        },
        border: {
          DEFAULT: "#1e3052",
          hover: "#243a60",
        },
        text: {
          DEFAULT: "#e8edf5",
          secondary: "#8898b8",
          tertiary: "#4a6080",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "cyber-grid":
          "linear-gradient(rgba(0,200,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,0.03) 1px,transparent 1px)",
        "accent-gradient": "linear-gradient(135deg, #00c8ff, #7c3aed)",
        "btn-gradient": "linear-gradient(135deg, #0091ff, #7c3aed)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
      animation: {
        pulse: "pulse 1.5s ease-in-out infinite",
        "spin-slow": "spin 2s linear infinite",
        fadeUp: "fadeUp 0.4s ease forwards",
        shimmer: "shimmer 1.5s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
