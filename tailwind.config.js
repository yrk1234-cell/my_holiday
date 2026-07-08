/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "28px",
    },
    extend: {
      colors: {
        // 品牌色板（延续 pitch 文件视觉语言）
        ink: "#1a1a1f",
        "ink-soft": "#54545e",
        night: "#0d2230",
        sea: "#1fc7b6",
        sun: "#ffd166",
        paper: "#fbf8f3",
        "paper-2": "#f3ede3",
        accent: "#ff6b3d",
        "accent-deep": "#e2502a",
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', '"Helvetica Neue"', '"Microsoft YaHei"', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', 'sans-serif'],
      },
      boxShadow: {
        glow: "0 14px 34px rgba(255,107,61,.45)",
        card: "0 26px 70px rgba(13,34,48,.12)",
        soft: "0 18px 46px rgba(13,34,48,.10)",
      },
      borderRadius: {
        '4xl': '28px',
        '3xl': '24px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
