import { TRPCClientError } from '@trpc/client';
import { z } from 'zod';
import { i18n } from '../translations';
import { setToken } from './session';
import { showToast } from './toast';

export function isUnauthorized(error: unknown): boolean {
  if (!(error instanceof TRPCClientError)) return false;
  return z.object({ code: z.literal('UNAUTHORIZED') }).safeParse(error.data).success;
}

export async function expireSession() {
  await setToken(null);
  showToast({ tone: 'warning', message: i18n.t('errors.sessionExpired') });
}

export async function loadForSession<T>(load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load();
  } catch (error) {
    if (!isUnauthorized(error)) throw error;
    await expireSession();
    return [];
  }
}
