function withOpacityVar(variable) {
  return ({ opacityValue }) =>
    opacityValue !== undefined ? `rgb(var(${variable}) / ${opacityValue})` : `rgb(var(${variable}))`;
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: withOpacityVar("--color-base"),
          surface: withOpacityVar("--color-surface"),
          elevated: withOpacityVar("--color-elevated"),
          border: withOpacityVar("--color-border"),
        },
        // Primary cyber palette, per brand spec
        cyber: {
          deep: "#321E48", // deep violet — surfaces, depth
          slate: "#43637E", // muted steel blue — secondary accent
          teal: "#65DCD5", // bright glow/cyan — primary interactive accent
          mint: "#D9FFF4", // pale mint — light-mode surfaces, high-key highlights
        },
        brand: {
          50: "#f2fdfb",
          100: "#D9FFF4",
          200: "#a8f2e7",
          // 300/400/500 are used as accent TEXT/icon color throughout the app.
          // They must be theme-aware: a bright teal reads fine on a dark
          // background but fails contrast on white, so these pull from CSS
          // variables that flip value between themes (see index.css).
          300: withOpacityVar("--color-brand-300"),
          400: withOpacityVar("--color-brand-400"),
          500: withOpacityVar("--color-brand-500"),
          600: "#43637E", // button backgrounds — already passes AA on white as-is
          700: "#374f66",
          800: "#321E48",
          900: "#241536",
        },
        safe: {
          DEFAULT: withOpacityVar("--color-safe"),
          muted: "#14532d",
        },
        danger: {
          DEFAULT: withOpacityVar("--color-danger"),
          muted: "#7f1d1d",
        },
        ink: {
          DEFAULT: withOpacityVar("--color-ink"),
          muted: withOpacityVar("--color-ink-muted"),
          faint: withOpacityVar("--color-ink-faint"),
        },
        // Subtle overlay tint for hover states / faint borders / gradient
        // stops. White in dark mode (lightens), black in light mode
        // (darkens) — same classes (veil/5, veil/10...) read correctly
        // in both themes, unlike a literal "white/5" which vanishes on
        // a white background.
        veil: withOpacityVar("--color-veil"),
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(101,220,213,0.15), 0 8px 32px -8px rgba(101,220,213,0.35)",
        card: "0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -12px rgba(0,0,0,0.5)",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "fade-in": {
          "0%": { opacity: 0, transform: "translateY(8px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        scan: "scan 2.4s linear infinite",
        "fade-in": "fade-in 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
