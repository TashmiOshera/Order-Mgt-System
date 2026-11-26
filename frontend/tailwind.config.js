module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#718096",
        brand: "#3559e0",
        canvas: "#f5f7fb"
      },
      boxShadow: {
        card: "0 8px 30px rgba(28, 42, 75, 0.06)"
      }
    }
  },
  plugins: []
};
