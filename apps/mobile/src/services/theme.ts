import { Uniwind } from 'uniwind';
import { toThemeChoice, type ThemeChoice } from '@app/theme';
import { getStored, setStored } from './storage';

const THEME_KEY = 'app.theme';

export function readTheme(): ThemeChoice {
  return toThemeChoice(getStored(THEME_KEY));
}

export function applyTheme(choice: ThemeChoice) {
  Uniwind.setTheme(choice);
}

export function saveTheme(choice: ThemeChoice) {
  return setStored(THEME_KEY, choice);
}
