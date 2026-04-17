/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // Azul profissional
        secondary: '#1e293b', // Slate escuro
        accent: '#10b981', // Verde para ações positivas
      }
    },
  },
  plugins: [],
}