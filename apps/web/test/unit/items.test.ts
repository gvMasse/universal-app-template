import { describe, expect, it } from 'vitest';
import { isValidTitle } from '@/screens/items/check';
import { AUTH_COPY, getErrorText } from '@/screens/items/mapper';
import { formatAction, formatDetails } from '@/screens/admin-audit/mapper';

describe('items screen', () => {
  it('accepts a title the API accepts', () => {
    expect(isValidTitle('Milk')).toBe(true);
    expect(isValidTitle('   ')).toBe(false);
    expect(isValidTitle('x'.repeat(121))).toBe(false);
  });

  it('explains known API errors and falls back for the rest', () => {
    expect(getErrorText('email-taken')).toContain('already');
    expect(getErrorText(null)).toContain('Something went wrong');
  });

  it('offers to switch between signing in and registering', () => {
    expect(AUTH_COPY.login.switch).toBe(AUTH_COPY.register.title);
  });
});

describe('audit journal', () => {
  it('labels known actions and lists details', () => {
    expect(formatAction('login')).toBe('Sign-in');
    expect(formatAction('custom')).toBe('custom');
    expect(formatDetails({ method: 'totp', ok: true })).toBe('method: totp, ok: true');
  });
});
