import { existsSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { app, nativeTheme } from 'electron';
import { toThemeChoice, type ThemeChoice } from '@app/theme';

const themeFile = () => join(app.getPath('userData'), 'theme.txt');

export function readTheme(): ThemeChoice {
  return toThemeChoice(existsSync(themeFile()) ? readFileSync(themeFile(), 'utf8') : null);
}

/** Drives the title bar and `prefers-color-scheme` in the renderer. */
export function applyTheme(choice: ThemeChoice) {
  nativeTheme.themeSource = choice;
}

export async function writeTheme(choice: ThemeChoice): Promise<void> {
  applyTheme(choice);
  await writeFile(themeFile(), choice);
}
