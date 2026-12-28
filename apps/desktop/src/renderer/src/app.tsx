import type { ThemeChoice } from '@app/theme';
import ThemePicker from './commons/theme-picker/component';
import Items from './screens/items/component';
import SignIn from './screens/sign-in/component';
import { useToken } from './services/session';

export default function App({ theme }: { theme: ThemeChoice }) {
  const token = useToken();
  return (
    <main>
      {token ? <Items /> : <SignIn />}
      <ThemePicker initial={theme} />
    </main>
  );
}
