import type { ApiError } from '@app/api/shared';

const ERRORS: Record<ApiError, string> = {
  'invalid-credentials': 'Wrong e-mail or password.',
  'email-taken': 'An account already uses this e-mail.',
  'rate-limited': 'Too many attempts. Try again in a few minutes.',
  'code-invalid': 'Wrong code.',
  'code-expired': 'This code has expired. Send a new one.',
  'too-many-attempts': 'Too many wrong codes. Send a new one.',
  'resend-too-soon': 'Wait a minute before asking for a new code.',
  'item-limit': 'You reached the maximum number of items.'
};

export function getErrorText(code: ApiError | null): string {
  return code ? ERRORS[code] : 'Something went wrong. Try again.';
}

export type AuthMode = 'login' | 'register';

export const AUTH_COPY: Record<AuthMode, { title: string; submit: string; switch: string }> = {
  login: { title: 'Sign in', submit: 'Sign in', switch: 'Create an account' },
  register: { title: 'Create an account', submit: 'Create account', switch: 'I have an account' }
};

export function formatItemDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
