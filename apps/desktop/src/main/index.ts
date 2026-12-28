import { app, BrowserWindow, ipcMain, shell } from 'electron';
import { join } from 'node:path';
import { z } from 'zod';
import { toThemeChoice } from '@app/theme';
import { CHANNELS } from '../shared/bridge';
import { readToken, writeToken } from './session';
import { applyTheme, readTheme, writeTheme } from './theme';
import { getWindowOptions, isExternalUrl } from './window';

function createWindow() {
  const window = new BrowserWindow(getWindowOptions(__dirname, app.getVersion()));
  window.on('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalUrl(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  const devUrl = process.env.ELECTRON_RENDERER_URL;
  if (devUrl) void window.loadURL(devUrl);
  else void window.loadFile(join(__dirname, '../renderer/index.html'));
}

const userDataDir = process.env.APP_USER_DATA_DIR;
if (userDataDir) app.setPath('userData', userDataDir);

ipcMain.handle(CHANNELS.readToken, () => readToken());
ipcMain.handle(CHANNELS.writeToken, (_, token: unknown) =>
  writeToken(z.string().nullable().parse(token))
);
ipcMain.handle(CHANNELS.readTheme, () => readTheme());
ipcMain.handle(CHANNELS.writeTheme, (_, choice: unknown) => writeTheme(toThemeChoice(choice)));

void app.whenReady().then(() => {
  applyTheme(readTheme());
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
