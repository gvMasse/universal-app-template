import { COLORS } from '@app/theme';

export function getThemeVariables(): Record<string, string> {
  return Object.fromEntries(
    Object.entries(COLORS).map(([name, value]) => [`--color-${name}`, value])
  );
}

export function applyTheme(root: HTMLElement) {
  for (const [name, value] of Object.entries(getThemeVariables()))
    root.style.setProperty(name, value);
}
