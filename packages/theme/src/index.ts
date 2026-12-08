export const COLORS = {
  primary: '#2563eb',
  'primary-strong': '#1d4ed8',
  'primary-dark': '#1e3a8a',
  secondary: '#dbeafe',
  'secondary-strong': '#bfdbfe',
  ink: '#111827',
  muted: '#6b7280',
  line: '#e5e7eb',
  surface: '#f9fafb',
  'surface-strong': '#f3f4f6',
  info: '#0284c7',
  success: '#16a34a',
  danger: '#dc2626',
  alert: '#d97706',
  'warning-bg': '#fef3c7',
  'warning-ink': '#78350f'
} as const;

export type ColorName = keyof typeof COLORS;
