import { describe, expect, it } from 'vitest';
import { getCodeError as getLoginCodeError, getLoginError } from '@/screens/admin-login/mapper';
import { formatSecret, getCodeError } from '@/screens/admin-security/mapper';

describe('two-factor screens', () => {
  it('groups the secret by four', () => {
    expect(formatSecret('ABCDEFGHIJ')).toBe('ABCD EFGH IJ');
    expect(formatSecret('')).toBe('');
  });

  it('explains a refused code', () => {
    expect(getCodeError('invalid-code')).toContain('Wrong code');
    expect(getCodeError(undefined)).toBeNull();
    expect(getLoginCodeError('expired')).toContain('sign in again');
    expect(getLoginError('invalid')).toBe('Wrong e-mail or password.');
  });
});
