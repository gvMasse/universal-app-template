import type { AdminSignInResult, SecondFactorResult } from '@app/api';

type PasswordFailure = Exclude<Extract<AdminSignInResult, { ok: false }>['reason'], 'two-factor'>;
type CodeFailure = Extract<SecondFactorResult, { ok: false }>['reason'];

const LOGIN_ERRORS: Record<PasswordFailure, string> = {
  invalid: 'Wrong e-mail or password.',
  'rate-limited': 'Too many attempts. Try again in a few minutes.'
};

const CODE_ERRORS: Record<CodeFailure, string> = {
  invalid: 'Wrong code.',
  expired: 'Too many tries or more than 5 minutes: sign in again.'
};

export function getLoginError(reason: PasswordFailure): string {
  return LOGIN_ERRORS[reason];
}

export function getCodeError(reason: CodeFailure): string {
  return CODE_ERRORS[reason];
}
