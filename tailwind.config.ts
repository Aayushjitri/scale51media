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
        sans: ["var(--font-inter)", "Arial", "Helvetica", "sans-serif"],
        meriva: ["var(--font-meriva)", "Outfit", "Poppins", "sans-serif"],
        editorial: ["var(--font-editorial)", "Cormorant Garamond", "Playfair Display", "serif"],
        // Scale51 Media — Growth Playground type system
        display: ["var(--font-display)", "Fraunces", "serif"],
        body: ["var(--font-body)", "Hanken Grotesk", "sans-serif"],
        marker: ["var(--font-marker)", "Caveat", "cursive"],
      },
      colors: {
        cream:        "#F7F6F2",
        surface:      "#FFFFFF",
        dark:         "#0F0F0F",
        accent:       "#F5C518",
        "accent-dark":"#E0B000",
        ink:          "#1A1A1A",
        muted:        "#6B6B6B",
        light:        "#AAAAAA",
        success:      "#4CAF50",
        warning:      "#FF9800",
        danger:       "#F44336",
        line:         "#EBEBEB",
        // Scale51 Media brand palette (legacy quiet-luxury)
        "s51-ink":        "#02000D",
        "s51-navy":       "#07203F",
        "s51-ivory":      "#EBDED4",
        "s51-clay":       "#D9AA90",
        "s51-terracotta": "#A65E46",
        // Scale51 Media — Growth Playground palette
        "p-cream":     "#FFF8F0",
        "p-ink":       "#0E0B1A",
        "p-tangerine": "#FF5C39",
        "p-sunbeam":   "#FFC93C",
        "p-blue":      "#3D5AFE",
        "p-mint":      "#16C79A",
        "p-bubblegum": "#FF8FB1",
      },
      borderRadius: {
        card: "20px",
        pill: "50px",
        btn:  "12px",
        input:"14px",
      },
      boxShadow: {
        card:   "0 4px 24px rgba(0,0,0,0.06)",
        accent: "0 4px 16px rgba(245,197,24,0.35)",
      },
      keyframes: {
        fadeSlideUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 4px 16px rgba(245,197,24,0.35)" },
          "50%":      { boxShadow: "0 4px 28px rgba(245,197,24,0.6)" },
        },
        shimmer: {
          from: { backgroundPosition: "-400px 0" },
          to:   { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        "fade-slide-up": "fadeSlideUp 0.4s ease both",
        "pulse-glow": "pulseGlow 2.4s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
