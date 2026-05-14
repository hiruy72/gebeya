/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#0A0A0A',
        surface: '#141414',
        card: '#1A1A1A',
        border: '#2A2A2A',
        cyan: '#00FFFF',
        cyanDim: '#00CCCC',
        cyanSubtle: '#003333',
        text: '#FFFFFF',
        textMuted: '#888888',
        textFaint: '#444444',
        error: '#FF4444',
        errorSubtle: '#330000',
        success: '#00FF88',
        successSubtle: '#003322',
        warning: '#FFAA00',
        warningSubtle: '#332200',
        overlay: 'rgba(0,0,0,0.7)',
        verified: '#00FFFF',
      },
    },
  },
  plugins: [],
};
