export const THEME_CHOICES = ['system', 'light', 'dark'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

export function toThemeChoice(value: unknown): ThemeChoice {
  return THEME_CHOICES.find(choice => choice === value) ?? 'system';
}
