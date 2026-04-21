/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#050507",
        panel: "#101114",
        ink: "#f7f8fb",
        muted: "#a5adb8",
        cyber: "#27e7ff",
        volt: "#52ff9a",
        danger: "#ff4d7d"
      },
      boxShadow: {
        neon: "0 0 32px rgba(39, 231, 255, 0.25)",
        volt: "0 0 28px rgba(82, 255, 154, 0.22)"
      }
    }
  },
  plugins: []
};
