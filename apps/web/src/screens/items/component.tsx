'use client';

import Link from 'next/link';
import { ApiProvider } from '@/services/trpc';
import { useToken } from '@/services/session';
import AuthForm from './child-component/auth-form/component';
import ItemList from './child-component/item-list/component';
import VerifyBanner from './child-component/verify-banner/component';
import { useMe } from './getter';
import { useSignOut } from './setter';
import { s } from './style';

function SignedIn() {
  const { data: me } = useMe();
  const signOut = useSignOut();
  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className={s.title}>{me ? `${me.name}’s items` : 'Your items'}</h1>
        <button type="button" className={s.link} onClick={() => void signOut()}>
          Sign out
        </button>
      </header>
      {me && !me.emailVerifiedAt && <VerifyBanner email={me.email} />}
      <ItemList />
    </>
  );
}

function Body() {
  const token = useToken();
  return token ? <SignedIn /> : <AuthForm />;
}

export default function Items() {
  return (
    <ApiProvider>
      <main className={s.page}>
        <Link href="/" className={s.link}>
          ← Home
        </Link>
        <Body />
      </main>
    </ApiProvider>
  );
}
