import Items from './screens/items/component';
import SignIn from './screens/sign-in/component';
import { useToken } from './services/session';

export default function App() {
  const token = useToken();
  return <main>{token ? <Items /> : <SignIn />}</main>;
}
