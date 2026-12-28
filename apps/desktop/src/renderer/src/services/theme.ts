import { COLORS } from '@app/theme';

export function getThemeVariables(): Record<string, string> {
  const dark = new Map(Object.entries(COLORS.dark));
  return Object.fromEntries(
    Object.entries(COLORS.light).map(([name, light]) => [
      `--color-${name}`,
      `light-dark(${light}, ${dark.get(name) ?? light})`
    ])
  );
}

export function applyTheme(root: HTMLElement) {
  for (const [name, value] of Object.entries(getThemeVariables()))
    root.style.setProperty(name, value);
}
