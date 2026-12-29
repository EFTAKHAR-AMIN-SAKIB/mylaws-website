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
          light: "#FFFFFF",
          dark: "#FFFFFF",
        },
        surface: {
          light: "#FFFFFF",
          cardLight: "#FFFFFF",
          dark: "#FFFFFF",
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
        // The assistant chat (/ask), matched to the phone app (flutter-app/lib/core/theme/app_colors.dart).
        // Navy ink = actions and the AI label; sand = the citizen's own message; bronze (accent) = links and marks.
        chat: {
          ink: "#102332",
          inkHover: "#1F4560",
          user: "#F4ECE0",
          userLine: "#DCC9A8",
          soft: "#F4F1E9",
          line: "#E2DCCE",
          control: "#807568",
          ai: "#EAF0F4",
          aiLine: "#C9D7E0",
          aiText: "#1F4560",
          verifiedBg: "#EBF5EE",
          verifiedLine: "#C3DFC9",
          verifiedText: "#1B5E34",
        },
      },
      fontFamily: {
        display: ["var(--font-anek)", "var(--font-cinzel)", "serif"],
        cinzel: ["var(--font-cinzel)", "var(--font-anek)", "serif"],
        nav: ["var(--font-lora)", "var(--font-bn-serif)", "Georgia", "serif"],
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
