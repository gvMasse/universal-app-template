import { COLORS } from '@app/theme';

export type Variant = 'primary' | 'secondary' | 'ghost';

export const CONTAINER: Record<Variant, string> = {
  primary: 'bg-primary',
  secondary: 'bg-white border border-line',
  ghost: 'bg-transparent'
};

export const LABEL: Record<Variant, string> = {
  primary: 'text-white',
  secondary: 'text-ink',
  ghost: 'text-primary'
};

export const ICON_COLOR: Record<Variant, string> = {
  primary: 'white',
  secondary: COLORS.primary,
  ghost: COLORS.primary
};

export const BASE = 'flex-row items-center justify-center gap-2 rounded-full px-5 py-3';

export function getContainerClass(variant: Variant, inactive: boolean): string {
  return `${BASE} ${CONTAINER[variant]} ${inactive ? 'opacity-50' : 'active:opacity-80'}`;
}
