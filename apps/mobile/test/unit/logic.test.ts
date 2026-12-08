import { TRPCClientError } from '@trpc/client';
import en from '../../src/translations/en.json';
import fr from '../../src/translations/fr.json';
import { isValidTitle } from '../../src/pages/items/check';
import { toExportJson } from '../../src/pages/profile/mapper';
import { loginSchema, registerSchema } from '../../src/pages/register/check';
import { getFailureKey, getFieldErrorKey } from '../../src/pages/register/mapper';
import {
  getVerifyFailureKey,
  isCompleteCode,
  keepDigits
} from '../../src/pages/verify-email/mapper';
import { getErrorMessageKey, shouldToastRefreshError } from '../../src/utils/error-message';
import { MAX_TOASTS, pushToast, removeToast, type Toast } from '../../src/utils/toast-queue';
import { getErrorKind } from '../../src/utils/trpc-error';

const toast = (id: number, message = `message ${id}`): Toast => ({
  id,
  tone: 'info',
  message,
  duration: 4000
});

const trpcError = (code?: string) =>
  new TRPCClientError('failed', code ? { result: { error: { data: { code } } } } : undefined);

function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key)
  );
}

describe('translations', () => {
  it('gives French every English key', () => {
    expect(keysOf(fr).sort()).toEqual(keysOf(en).sort());
  });
});

describe('forms share the API rules', () => {
  it('validates login and register like the server', () => {
    expect(loginSchema.safeParse({ email: 'a@example.com', password: 'x' }).success).toBe(true);
    const account = { name: 'A', email: 'a@example.com', password: 'password1' };
    expect(registerSchema.safeParse(account).success).toBe(true);
    expect(registerSchema.safeParse({ ...account, password: 'short' }).success).toBe(false);
  });

  it('accepts only titles the API accepts', () => {
    expect(isValidTitle('Milk')).toBe(true);
    expect(isValidTitle('  ')).toBe(false);
  });
});

describe('failure messages', () => {
  it('maps API errors to translation keys', () => {
    expect(getFailureKey('email-taken')).toBe('auth.emailTaken');
    expect(getFailureKey('item-limit')).toBe('common.error');
    expect(getFailureKey(null)).toBe('common.error');
    expect(getFieldErrorKey('password')).toBe('auth.passwordRule');
    expect(getVerifyFailureKey('code-expired')).toBe('verify.expired');
  });

  it('reads verification codes', () => {
    expect(keepDigits('12 a3-456789')).toBe('123456');
    expect(isCompleteCode('123456')).toBe(true);
    expect(isCompleteCode('12345')).toBe(false);
  });
});

describe('toast queue', () => {
  it('ignores a toast already on screen', () => {
    const queue = pushToast([], toast(1, 'same'));
    expect(pushToast(queue, toast(2, 'same'))).toBe(queue);
  });

  it(`keeps at most ${MAX_TOASTS} toasts, dropping the oldest`, () => {
    const queue = [1, 2, 3, 4].reduce<readonly Toast[]>((all, id) => pushToast(all, toast(id)), []);
    expect(queue.map(item => item.id)).toEqual([2, 3, 4]);
  });

  it('removes by id and keeps the same queue when the id is unknown', () => {
    const queue = pushToast([], toast(1));
    expect(removeToast(queue, 1)).toEqual([]);
    expect(removeToast(queue, 9)).toBe(queue);
  });
});

describe('error kinds', () => {
  it('maps tRPC errors to kinds and messages', () => {
    expect(getErrorKind(trpcError('UNAUTHORIZED'))).toBe('unauthorized');
    expect(getErrorKind(trpcError())).toBe('network');
    expect(getErrorKind(new Error('x'))).toBe('unknown');
    expect(getErrorMessageKey('network')).toBe('errors.network');
    expect(shouldToastRefreshError('server', true)).toBe(true);
    expect(shouldToastRefreshError('unauthorized', true)).toBe(false);
  });
});

describe('data export', () => {
  it('writes readable JSON', () => {
    expect(toExportJson({ a: 1 })).toBe('{\n  "a": 1\n}');
  });
});
