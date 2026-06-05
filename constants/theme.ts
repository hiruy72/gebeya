/** Light UI with indigo accent. Tailwind `cyan` = primary brand color. */
export const colors = {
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
  onAccent: '#FFFFFF',
} as const;

export const authAmbient = {
  blobTop: 'rgba(99, 102, 241, 0.12)',
  blobMid: 'rgba(99, 102, 241, 0.07)',
  blobBottom: 'rgba(99, 102, 241, 0.05)',
} as const;

export const appName = {
  latin: 'Gebeya',
  amharic: 'ገበያ',
  tagline: 'Shop local. Connect direct.',
} as const;

export const authLayout = {
  maxContentWidth: 400,
} as const;
