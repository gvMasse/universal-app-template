import { cookies } from 'next/headers';
import { toThemeChoice, type ThemeChoice } from '@app/theme';

const THEME_COOKIE = 'app.theme';
const ONE_YEAR = 60 * 60 * 24 * 365;

export async function readTheme(): Promise<ThemeChoice> {
  return toThemeChoice((await cookies()).get(THEME_COOKIE)?.value);
}

export async function writeTheme(choice: ThemeChoice) {
  (await cookies()).set(THEME_COOKIE, choice, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ONE_YEAR
  });
}
