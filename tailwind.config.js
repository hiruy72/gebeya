/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        surface: '#F5F5F7',
        card: '#FFFFFF',
        border: '#E8E8ED',
        cyan: '#6366F1',
        cyanDim: '#4F46E5',
        cyanSubtle: '#EEF2FF',
        text: '#111827',
        textMuted: '#6B7280',
        textFaint: '#9CA3AF',
        error: '#DC2626',
        errorSubtle: '#FEF2F2',
        success: '#059669',
        successSubtle: '#ECFDF5',
        warning: '#D97706',
        warningSubtle: '#FFFBEB',
        overlay: 'rgba(17, 24, 39, 0.55)',
        verified: '#059669',
      },
    },
  },
  plugins: [],
};
