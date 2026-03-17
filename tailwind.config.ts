import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"] ,
  theme: {
    extend: {
      fontFamily: {
        sans: ["\"Noto Sans\"", "ui-sans-serif", "system-ui"],
        display: ["\"Noto Serif\"", "ui-serif", "Georgia" ]
      },
      colors: {
        ink: "#1C1B19",
        sand: "#F5F1E8",
        clay: "#D9C7A2",
        leaf: "#3C6E5D",
        ember: "#C24D2C",
        sky: "#9CC7D1"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(28, 27, 25, 0.12)",
        lift: "0 18px 50px rgba(28, 27, 25, 0.2)"
      },
      borderRadius: {
        xl2: "1.25rem"
      }
    }
  },
  plugins: []
};

export default config;
