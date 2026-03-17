/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        'bg-900': '#0f172a',
        'bg-800': '#071025',
        'surface-900': '#0b1220',
        violet: {
          600: '#7c3aed',
        },
        slate: {
          300: '#94a3b8',
          400: '#9ca3af',
        },
      },
      borderRadius: {
        '2xl': '16px',
      },
      spacing: {
        '4.5': '18px',
      },
    },
  },
  plugins: [],
}

