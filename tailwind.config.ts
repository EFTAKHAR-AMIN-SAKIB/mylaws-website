import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          light: "#FBF9F5",
          dark: "#FBF9F5",
        },
        surface: {
          light: "#FAF8F5",
          cardLight: "#FFFFFF",
          dark: "#FAF8F5",
          cardDark: "#FFFFFF",
        },
        primary: {
          light: "#161412",
          dark: "#161412",
        },
        secondary: {
          light: "#4A453E",
          dark: "#4A453E",
        },
        accent: {
          light: "#825A23",
          dark: "#825A23",
          gold: "#B8860B",
          bronze: "#734F1D",
        },
        border: {
          light: "#E7E2D6",
          dark: "#E7E2D6",
          accentLight: "#D3C7B5",
          accentDark: "#D3C7B5",
        },
      },
      fontFamily: {
        display: ["var(--font-anek)", "var(--font-cinzel)", "serif"],
        cinzel: ["var(--font-cinzel)", "var(--font-anek)", "serif"],
        serif: ["Georgia", "serif"],
        sans: ["var(--font-inter)", "var(--font-hind)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        bangla: ["var(--font-anek)", "var(--font-hind)", "'SolaimanLipi'", "'Kalpurush'", "sans-serif"],
        anek: ["var(--font-anek)", "sans-serif"],
        hind: ["var(--font-hind)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
