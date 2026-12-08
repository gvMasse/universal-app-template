'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, signInAdmin, signOutAdmin, verifyAdminSecondFactor } from '@app/api';
import { getDb } from '@/services/db';
import { readClientIp } from '@/utils/request';
import { getCodeError, getLoginError } from './mapper';

export interface LoginState {
  error: string | null;
  email: string;
  /** Set once the password is right and the authenticator code is still to come. */
  challenge: string | null;
}

const field = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
};

async function openSession(session: { token: string; expiresAt: Date }): Promise<never> {
  (await cookies()).set(ADMIN_COOKIE, session.token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: session.expiresAt
  });
  redirect('/admin');
}

async function checkCode(email: string, challenge: string, formData: FormData) {
  const result = await verifyAdminSecondFactor(getDb(), {
    challenge,
    code: field(formData, 'code'),
    ip: readClientIp(await headers())
  });
  if (result.ok) return openSession(result);
  const error = getCodeError(result.reason);
  return { error, email, challenge: result.reason === 'invalid' ? challenge : null };
}

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = field(formData, 'email');
  const challenge = field(formData, 'challenge');
  if (challenge) return checkCode(email, challenge, formData);

  const result = await signInAdmin(getDb(), {
    email,
    password: field(formData, 'password'),
    ip: readClientIp(await headers())
  });
  if (result.ok) return openSession(result);
  if (result.reason === 'two-factor') return { error: null, email, challenge: result.challenge };
  return { error: getLoginError(result.reason), email, challenge: null };
}

export async function logout() {
  const jar = await cookies();
  await signOutAdmin(getDb(), jar.get(ADMIN_COOKIE)?.value ?? null, readClientIp(await headers()));
  jar.delete(ADMIN_COOKIE);
  redirect('/admin/login');
}
