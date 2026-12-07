/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        fg: "var(--fg)",
        surface: "var(--surface)",
        "surface-alt": "var(--surface-alt)",
        border: "var(--border)",
        muted: "var(--muted)",
        accent: {
          yellow: "var(--accent-yellow)",
          "yellow-soft": "var(--accent-yellow-soft)",
          red: "var(--accent-red)",
          "red-soft": "var(--accent-red-soft)",
          green: "var(--accent-green)",
          "green-soft": "var(--accent-green-soft)",
          blue: "var(--accent-blue)",
          "blue-soft": "var(--accent-blue-soft)",
          purple: "var(--accent-purple)",
          "purple-soft": "var(--accent-purple-soft)",
          orange: "var(--accent-orange)",
          "orange-soft": "var(--accent-orange-soft)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
