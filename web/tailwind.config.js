/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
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
      },
    },
  },
  plugins: [],
};
