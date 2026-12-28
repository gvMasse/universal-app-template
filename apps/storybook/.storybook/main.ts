import { resolve } from 'node:path';
import type { StorybookConfig } from '@storybook/react-native-web-vite';
import tailwindcss from '@tailwindcss/vite';
import { uniwind } from 'uniwind/vite';
import { mergeConfig, type Plugin } from 'vite';

const APPS = resolve(import.meta.dirname, '../..');
const FILES = '**/*.stories.tsx';

/** `@/` means a different folder in each app, so it is resolved from the importing file. */
const appAlias: Plugin = {
  name: 'app-alias',
  enforce: 'pre',
  resolveId(source, importer) {
    if (!source.startsWith('@/') || !importer?.startsWith(`${APPS}/`)) return null;
    const app = importer.slice(APPS.length + 1).split('/')[0] ?? '';
    return this.resolve(resolve(APPS, app, 'src', source.slice(2)), importer, { skipSelf: true });
  }
};

const config: StorybookConfig = {
  framework: '@storybook/react-native-web-vite',
  core: { disableTelemetry: true },
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  stories: [
    { directory: `${APPS}/web/src`, files: FILES, titlePrefix: 'Web' },
    { directory: `${APPS}/desktop/src/renderer/src`, files: FILES, titlePrefix: 'Desktop' },
    { directory: `${APPS}/mobile/src`, files: FILES, titlePrefix: 'Mobile' }
  ],
  viteFinal: base =>
    mergeConfig(base, {
      plugins: [appAlias, tailwindcss(), uniwind({ cssEntryFile: './styles/mobile.css' })],
      resolve: { alias: { '@renderer': `${APPS}/desktop/src/renderer/src` } }
    })
};

export default config;
