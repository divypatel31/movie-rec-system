/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        marquee: {
          bg: "#12141C",
          surface: "#1B1E29",
          surfaceAlt: "#232735",
          line: "#2B2F3D",
          text: "#F3EFE6",
          muted: "#9098AC",
          amber: "#E8A33D",
          rust: "#C65D42",
        },
      },
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      letterSpacing: {
        marquee: "0.02em",
      },
    },
  },
  plugins: [],
};
