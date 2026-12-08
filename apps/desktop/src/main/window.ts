import { join } from 'node:path';
import type { BrowserWindowConstructorOptions } from 'electron';
import { VERSION_ARG } from '../shared/bridge';

export function getWindowOptions(
  preloadDir: string,
  version: string
): BrowserWindowConstructorOptions {
  return {
    width: 960,
    height: 720,
    minWidth: 480,
    minHeight: 480,
    show: false,
    title: 'App',
    webPreferences: {
      preload: join(preloadDir, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      additionalArguments: [`${VERSION_ARG}${version}`]
    }
  };
}

/** Links leave the app for the system browser; only http(s) ones, never file: or custom schemes. */
export function isExternalUrl(url: string): boolean {
  return URL.canParse(url) && ['http:', 'https:'].includes(new URL(url).protocol);
}
