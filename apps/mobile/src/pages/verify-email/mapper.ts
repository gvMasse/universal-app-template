import type { ApiError } from '@app/api/shared';

const FAILURE_KEYS = {
  'code-invalid': 'verify.invalid',
  'code-expired': 'verify.expired',
  'too-many-attempts': 'verify.tooManyAttempts',
  'resend-too-soon': 'verify.tooSoon',
  'rate-limited': 'verify.tooSoon'
} as const satisfies Partial<Record<ApiError, string>>;

type FailureKey = (typeof FAILURE_KEYS)[keyof typeof FAILURE_KEYS] | 'common.error';

const isFailureCode = (code: string): code is keyof typeof FAILURE_KEYS => code in FAILURE_KEYS;

export function getVerifyFailureKey(code: ApiError | null): FailureKey {
  return code && isFailureCode(code) ? FAILURE_KEYS[code] : 'common.error';
}

export function isCompleteCode(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function keepDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 6);
}
