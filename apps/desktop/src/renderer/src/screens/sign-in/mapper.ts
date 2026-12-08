import type { ApiError } from '@app/api/shared';

const ERRORS: Partial<Record<ApiError, string>> = {
  'invalid-credentials': 'Wrong e-mail or password.',
  'rate-limited': 'Too many attempts. Try again in a few minutes.'
};

export function getSignInError(code: ApiError | null): string {
  return (code && ERRORS[code]) ?? 'Cannot reach the API. Is the web app running?';
}
