import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, getAdminSession, getTwoFactorStatus } from '@app/api';
import { getDb } from '@/services/db';
import { ApiProvider } from '@/services/trpc';
import { logout } from '@/screens/admin-login/setter';

const LINKS = [
  { href: '/admin', label: 'Users' },
  { href: '/admin/audit', label: 'Journal' },
  { href: '/admin/security', label: 'Security' },
  { href: '/admin/api-docs', label: 'API' }
] as const;

function Nav() {
  return (
    <nav className="flex items-center gap-6">
      <Link href="/admin" className="font-semibold text-slate-900">
        App · Backoffice
      </Link>
      {LINKS.map(link => (
        <Link
          key={link.href}
          href={link.href}
          className="text-sm text-slate-600 hover:text-slate-900"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function TwoFactorNotice() {
  return (
    <p className="bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
      Two-factor login is off for this account.{' '}
      <Link href="/admin/security" className="font-medium underline">
        Turn it on
      </Link>
    </p>
  );
}

export default async function PanelLayout({ children }: LayoutProps<'/admin'>) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value ?? null;
  const admin = await getAdminSession(getDb(), token);
  if (!admin) redirect('/admin/login');
  const twoFactor = await getTwoFactorStatus(getDb(), admin.id);

  return (
    <ApiProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900 scheme-light">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Nav />
            <form action={logout} className="flex items-center gap-4">
              <span className="text-sm text-slate-500">{admin.email}</span>
              <button type="submit" className="text-sm text-slate-500 hover:text-slate-900">
                Sign out
              </button>
            </form>
          </div>
        </header>
        {!twoFactor.enabledAt && <TwoFactorNotice />}
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </div>
    </ApiProvider>
  );
}
