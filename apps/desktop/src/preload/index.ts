import { contextBridge, ipcRenderer } from 'electron';
import { toThemeChoice } from '@app/theme';
import { CHANNELS, readVersion, type DesktopBridge } from '../shared/bridge';

const bridge: DesktopBridge = {
  version: readVersion(process.argv),
  platform: process.platform,
  readToken: async () => {
    const token: unknown = await ipcRenderer.invoke(CHANNELS.readToken);
    return typeof token === 'string' ? token : null;
  },
  writeToken: async token => {
    await ipcRenderer.invoke(CHANNELS.writeToken, token);
  },
  readTheme: async () => toThemeChoice(await ipcRenderer.invoke(CHANNELS.readTheme)),
  writeTheme: async choice => {
    await ipcRenderer.invoke(CHANNELS.writeTheme, choice);
  }
};

contextBridge.exposeInMainWorld('desktop', bridge);
