import type { Preview } from '@storybook/react-native-web-vite';
import { useEffect, type ReactNode } from 'react';
import { Uniwind } from 'uniwind';
import '../../mobile/src/translations';
import desktop from '../styles/desktop.css?inline';
import mobile from '../styles/mobile.css?inline';
import web from '../styles/web.css?inline';

const STYLES = new Map([
  ['Web', web],
  ['Desktop', desktop],
  ['Mobile', mobile]
]);

function Scheme({ dark, children }: { dark: boolean; children: ReactNode }) {
  useEffect(() => {
    const scheme = dark ? 'dark' : 'light';
    document.documentElement.dataset.scheme = scheme;
    Uniwind.setTheme(scheme);
  }, [dark]);
  return children;
}

const preview: Preview = {
  tags: ['autodocs'],
  initialGlobals: { scheme: 'light' },
  globalTypes: {
    scheme: {
      description: 'Color scheme',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' }
        ],
        dynamicTitle: true
      }
    }
  },
  parameters: {
    // Each app styles bare elements such as `button`, so stories run in frames on docs pages.
    docs: { story: { inline: false, height: '180px' } }
  },
  decorators: [
    (Story, { title, globals }) => (
      <Scheme dark={globals.scheme === 'dark'}>
        <style>{STYLES.get(title.split('/')[0] ?? '')}</style>
        <Story />
      </Scheme>
    )
  ]
};

export default preview;
