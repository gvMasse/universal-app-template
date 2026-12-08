import { z } from 'zod';
import { LOCALES } from '@app/db/locale';

export { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from '@app/db/locale';

export const ITEM_TITLE_MAX = 120;

export const locale = z.enum(LOCALES);

export const password = z
  .string()
  .min(8)
  .regex(/[A-Za-z]/, 'needs a letter')
  .regex(/\d/, 'needs a digit');

export const email = z.string().trim().toLowerCase().pipe(z.email());

export const profileInput = z.object({
  name: z.string().trim().min(1).max(80),
  locale
});

export const registerInput = profileInput.extend({ email, password });

export const loginInput = z.object({ email, password: z.string().min(1) });

export const verifyEmailInput = z.object({ code: z.string().regex(/^\d{6}$/) });

export const itemTitle = z.string().trim().min(1).max(ITEM_TITLE_MAX);

export const createItemInput = z.object({ id: z.uuid(), title: itemTitle });

export const removeItemInput = z.object({ id: z.uuid() });

/** The `message` of every error a client is expected to explain to the user. */
export const API_ERRORS = [
  'invalid-credentials',
  'email-taken',
  'rate-limited',
  'code-invalid',
  'code-expired',
  'too-many-attempts',
  'resend-too-soon',
  'item-limit'
] as const;

export type ApiError = (typeof API_ERRORS)[number];

export function readApiError(error: unknown): ApiError | null {
  const message = z.object({ message: z.string() }).safeParse(error).data?.message;
  return API_ERRORS.find(code => code === message) ?? null;
}

export const CLIENT_HEADER = 'x-app-client';
