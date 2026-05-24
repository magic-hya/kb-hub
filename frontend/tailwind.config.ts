import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{vue,ts}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#00d4aa",
          light: "#33e5c2",
          dim: "#009e7e",
          soft: "rgba(0, 212, 170, 0.12)",
        },
        ink: {
          title: "#1d2129",
          body: "#3d4a5c",
          muted: "#6b7785",
        },
        canvas: {
          DEFAULT: "#f0f6f4",
          chat: "#f5faf8",
          card: "#ffffff",
        },
      },
      fontFamily: {
        display: ['"Literata"', '"Microsoft YaHei"', '"Songti SC"', "Georgia", "serif"],
        body: ['"Lexend"', '"Microsoft YaHei"', '"PingFang SC"', "system-ui", "sans-serif"],
        ui: ['"Outfit"', '"Lexend"', '"Microsoft YaHei"', "sans-serif"],
        brand: ['"Sora"', '"Microsoft YaHei"', "serif"],
      },
      boxShadow: {
        card: "0 2px 12px rgba(15, 23, 42, 0.05), 0 0 0 1px rgba(15, 23, 42, 0.09)",
        brand: "0 4px 14px rgba(0, 212, 170, 0.24)",
      },
      keyframes: {
        "aurora-drift": {
          "0%": { transform: "translate(0, 0) scale(1)", opacity: "1" },
          "50%": { transform: "translate(-1.5%, 2%) scale(1.02)", opacity: "0.92" },
          "100%": { transform: "translate(1%, -1%) scale(1.01)", opacity: "1" },
        },
        "page-bg-shift": {
          "0%": { backgroundPosition: "0% 40%" },
          "100%": { backgroundPosition: "100% 60%" },
        },
        "bubble-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.985)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "aurora-drift": "aurora-drift 22s ease-in-out infinite",
        "page-bg-shift": "page-bg-shift 36s ease-in-out infinite alternate",
        "bubble-in": "bubble-in 260ms cubic-bezier(0.22, 1, 0.36, 1) both",
        blink: "blink 1s steps(1) infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
