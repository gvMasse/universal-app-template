import { describe, expect, it } from 'vitest';
import {
  base32Decode,
  base32Encode,
  createRecoveryCodes,
  createTotpSecret,
  getOtpauthUri,
  getStep,
  getTotpCode,
  normalizeRecoveryCode,
  verifyTotp
} from '../../src/services/totp';

// RFC 6238 appendix B: the ASCII secret "12345678901234567890", SHA-1, 8 digits there; the
// last 6 digits are what a 6-digit generator returns.
const RFC_SECRET = base32Encode(Buffer.from('12345678901234567890'));

describe('totp', () => {
  it('round-trips base32', () => {
    const bytes = Buffer.from('any bytes at all');
    expect(base32Decode(base32Encode(bytes))).toEqual(bytes);
    expect(base32Encode(Buffer.from('12345678901234567890'))).toBe(
      'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
    );
  });

  it('matches the RFC 6238 test vectors', () => {
    expect(getTotpCode(RFC_SECRET, getStep(new Date(59_000)))).toBe('287082');
    expect(getTotpCode(RFC_SECRET, getStep(new Date(1_111_111_109_000)))).toBe('081804');
    expect(getTotpCode(RFC_SECRET, getStep(new Date(2_000_000_000_000)))).toBe('279037');
  });

  it('accepts one step of clock drift and refuses replays', () => {
    const secret = createTotpSecret();
    const now = new Date('2026-12-08T10:00:10Z');
    const step = getStep(now);
    expect(verifyTotp(secret, getTotpCode(secret, step), { now, lastStep: null })).toBe(step);
    expect(verifyTotp(secret, getTotpCode(secret, step - 1), { now, lastStep: null })).toBe(
      step - 1
    );
    expect(verifyTotp(secret, getTotpCode(secret, step - 2), { now, lastStep: null })).toBeNull();
    expect(verifyTotp(secret, getTotpCode(secret, step), { now, lastStep: step })).toBeNull();
    expect(verifyTotp(secret, 'abcdef', { now, lastStep: null })).toBeNull();
  });

  it('builds the uri authenticator apps read', () => {
    const uri = getOtpauthUri('ABC', 'admin@example.com');
    expect(uri).toMatch(/^otpauth:\/\/totp\/App%20back-office%3Aadmin%40example\.com\?secret=ABC/);
  });

  it('makes ten distinct recovery codes and reads them loosely', () => {
    const codes = createRecoveryCodes();
    expect(new Set(codes).size).toBe(10);
    expect(codes[0]).toMatch(/^[a-z2-7]{4}-[a-z2-7]{4}$/);
    expect(normalizeRecoveryCode(' ABCD efgh ')).toBe('abcd-efgh');
  });
});
