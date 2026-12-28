import type { Preview } from '@storybook/react-native-web-vite';
import '../../mobile/src/translations';
import desktop from '../styles/desktop.css?inline';
import mobile from '../styles/mobile.css?inline';
import web from '../styles/web.css?inline';

const STYLES = new Map([
  ['Web', web],
  ['Desktop', desktop],
  ['Mobile', mobile]
]);

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    // Each app styles bare elements such as `button`, so stories run in frames on docs pages.
    docs: { story: { inline: false, height: '180px' } }
  },
  decorators: [
    (Story, { title }) => (
      <>
        <style>{STYLES.get(title.split('/')[0] ?? '')}</style>
        <Story />
      </>
    )
  ]
};

export default preview;
