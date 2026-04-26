/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // === Modern Dark Violet Palette ===
        violet: {
          950: "#0a0816",   // Основной фон — почти чёрный с фиолетовым оттенком
          900: "#0f0d1e",   // Фон секций
          800: "#1a1630",   // Фон карточек
          700: "#26215C",   // Активные карточки
          600: "#3C3489",   // Границы, разделители
          500: "#534AB7",   // Акцентный фиолетовый
          400: "#7F77DD",   // Основной акцент
          300: "#AFA9EC",   // Светлый акцент
          200: "#CECBF6",   // Очень светлый
          100: "#EEEDFE",   // Фоновые плашки
        },
        teal: {
          500: "#1D9E75",
          400: "#5DCAA5",
          300: "#9FE1CB",
        },
        coral: {
          500: "#D85A30",
          400: "#F0997B",
        },
        amber: {
          400: "#EF9F27",
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        // Glassmorphism градиент
        "glass": "linear-gradient(135deg, rgba(127,119,221,0.1) 0%, rgba(26,22,48,0.8) 100%)",
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        // Фиолетовое свечение для активных элементов
        "glow-violet": "0 0 20px rgba(127, 119, 221, 0.3)",
        "glow-sm": "0 0 10px rgba(127, 119, 221, 0.2)",
        "card": "0 4px 24px rgba(0,0,0,0.4)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
