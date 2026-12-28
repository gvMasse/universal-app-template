import type { Metadata } from 'next';
import { readTheme } from '@/services/theme';
import './globals.css';

export const metadata: Metadata = {
  title: 'App',
  description: 'A starter with a web app, a mobile app and a desktop app on one typed API.'
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-full antialiased" data-scheme={await readTheme()}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
