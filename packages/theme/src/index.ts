export * from './choice';

const LIGHT = {
  page: '#ffffff',
  card: '#ffffff',
  surface: '#f9fafb',
  'surface-strong': '#f3f4f6',
  ink: '#111827',
  muted: '#6b7280',
  line: '#e5e7eb',
  primary: '#2563eb',
  'primary-strong': '#1d4ed8',
  'primary-dark': '#1e3a8a',
  'on-primary': '#ffffff',
  secondary: '#dbeafe',
  'secondary-strong': '#bfdbfe',
  info: '#0284c7',
  success: '#16a34a',
  danger: '#dc2626',
  alert: '#d97706',
  'warning-bg': '#fef3c7',
  'warning-ink': '#78350f'
} as const;

export type ColorName = keyof typeof LIGHT;
export type Scheme = 'light' | 'dark';

const DARK: Record<ColorName, string> = {
  page: '#111827',
  card: '#1f2937',
  surface: '#111827',
  'surface-strong': '#2d3748',
  ink: '#f9fafb',
  muted: '#9ca3af',
  line: '#374151',
  primary: '#60a5fa',
  'primary-strong': '#93c5fd',
  'primary-dark': '#bfdbfe',
  'on-primary': '#0f172a',
  secondary: '#1e3a8a',
  'secondary-strong': '#1e40af',
  info: '#38bdf8',
  success: '#4ade80',
  danger: '#f87171',
  alert: '#fbbf24',
  'warning-bg': '#451a03',
  'warning-ink': '#fde68a'
};

export const COLORS: Record<Scheme, Record<ColorName, string>> = { light: LIGHT, dark: DARK };
