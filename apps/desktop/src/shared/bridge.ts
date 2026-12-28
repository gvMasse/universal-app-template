import type { ThemeChoice } from '@app/theme';

/** What the preload script exposes to the renderer as `window.desktop`. */
export interface DesktopBridge {
  version: string;
  platform: string;
  readToken: () => Promise<string | null>;
  writeToken: (token: string | null) => Promise<void>;
  readTheme: () => Promise<ThemeChoice>;
  writeTheme: (choice: ThemeChoice) => Promise<void>;
}

export const CHANNELS = {
  readToken: 'session:read',
  writeToken: 'session:write',
  readTheme: 'theme:read',
  writeTheme: 'theme:write'
} as const;

export const VERSION_ARG = '--app-version=';

export function readVersion(argv: readonly string[]): string {
  const arg = argv.find(item => item.startsWith(VERSION_ARG));
  return arg ? arg.slice(VERSION_ARG.length) : '0.0.0';
}
