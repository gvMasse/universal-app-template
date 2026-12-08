import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { hashPassword, schema } from '@app/db';
import { signInAdmin, verifyAdminSecondFactor } from '../../src/services/admin-session';
import { getStep, getTotpCode } from '../../src/services/totp';
import { caller, db } from './caller';

const PASSWORD = 'two-factor-password';
const STEP_MS = 30_000;

async function adminWithSession() {
  const email = `totp-${randomUUID()}@example.com`;
  await db
    .insert(schema.admin)
    .values({ email, name: 'Totp admin', passwordHash: await hashPassword(PASSWORD) });
  const result = await signInAdmin(db, { email, password: PASSWORD, ip: null });
  if (!result.ok) throw new Error('sign-in failed');
  return { email, api: caller({ adminToken: result.token }) };
}

/** A code from a later step than any used yet, the way a phone would show the next one. */
const codeAt = (secret: string, offsetSteps: number) =>
  getTotpCode(secret, getStep(new Date(Date.now() + offsetSteps * STEP_MS)));

async function challengeFor(email: string) {
  const result = await signInAdmin(db, { email, password: PASSWORD, ip: null });
  if (result.ok || result.reason !== 'two-factor') throw new Error('expected a second step');
  return result.challenge;
}

describe('backoffice two-factor login', () => {
  it('turns on only after a first valid code, and hands out recovery codes', async () => {
    const { api } = await adminWithSession();
    expect(await api.adminSecurity.status()).toEqual({ enabledAt: null, recoveryCodesLeft: 0 });
    const { secret, uri } = await api.adminSecurity.start();
    expect(uri).toContain(`secret=${secret}`);
    await expect(api.adminSecurity.confirm({ code: '000000' })).rejects.toThrow('invalid-code');
    const { recoveryCodes } = await api.adminSecurity.confirm({ code: codeAt(secret, 0) });
    expect(recoveryCodes).toHaveLength(10);
    expect(await api.adminSecurity.status()).toMatchObject({ recoveryCodesLeft: 10 });
  });

  it('asks for a code after the password, and refuses a replayed one', async () => {
    const { email, api } = await adminWithSession();
    const { secret } = await api.adminSecurity.start();
    await api.adminSecurity.confirm({ code: codeAt(secret, -1) });

    const challenge = await challengeFor(email);
    expect(await verifyAdminSecondFactor(db, { challenge, code: '123456', ip: null })).toEqual({
      ok: false,
      reason: 'invalid'
    });
    const code = codeAt(secret, 0);
    const signedIn = await verifyAdminSecondFactor(db, { challenge, code, ip: null });
    expect(signedIn.ok).toBe(true);
    if (!signedIn.ok) return;
    await expect(
      caller({ adminToken: signedIn.token }).admin.users({ limit: 1 })
    ).resolves.toBeDefined();

    const again = await challengeFor(email);
    expect(await verifyAdminSecondFactor(db, { challenge: again, code, ip: null })).toEqual({
      ok: false,
      reason: 'invalid'
    });
    expect(
      await verifyAdminSecondFactor(db, { challenge, code: codeAt(secret, 1), ip: null })
    ).toEqual({ ok: false, reason: 'expired' });
  });

  it('accepts each recovery code once', async () => {
    const { email, api } = await adminWithSession();
    const { secret } = await api.adminSecurity.start();
    const { recoveryCodes } = await api.adminSecurity.confirm({ code: codeAt(secret, 0) });
    const [first = ''] = recoveryCodes;

    const used = await verifyAdminSecondFactor(db, {
      challenge: await challengeFor(email),
      code: first.toUpperCase().replace('-', ' '),
      ip: null
    });
    expect(used.ok).toBe(true);
    const reused = await verifyAdminSecondFactor(db, {
      challenge: await challengeFor(email),
      code: first,
      ip: null
    });
    expect(reused).toEqual({ ok: false, reason: 'invalid' });
    expect(await api.adminSecurity.status()).toMatchObject({ recoveryCodesLeft: 9 });
  });

  it('drops a challenge after five wrong codes', async () => {
    const { email, api } = await adminWithSession();
    const { secret } = await api.adminSecurity.start();
    await api.adminSecurity.confirm({ code: codeAt(secret, -1) });
    const challenge = await challengeFor(email);
    for (let attempt = 0; attempt < 5; attempt += 1)
      await verifyAdminSecondFactor(db, { challenge, code: '000000', ip: null });
    expect(
      await verifyAdminSecondFactor(db, { challenge, code: codeAt(secret, 0), ip: null })
    ).toEqual({ ok: false, reason: 'expired' });
  });

  it('turns off only with a valid code, and journals both changes', async () => {
    const { email, api } = await adminWithSession();
    const { secret } = await api.adminSecurity.start();
    await api.adminSecurity.confirm({ code: codeAt(secret, -1) });
    await expect(api.adminSecurity.disable({ code: '000000' })).rejects.toThrow('invalid-code');
    await api.adminSecurity.disable({ code: codeAt(secret, 0) });
    expect(await signInAdmin(db, { email, password: PASSWORD, ip: null })).toMatchObject({
      ok: true
    });
    const actions = await db
      .select({ action: schema.adminAudit.action })
      .from(schema.adminAudit)
      .where(eq(schema.adminAudit.adminEmail, email));
    expect(actions.map(row => row.action)).toEqual(
      expect.arrayContaining(['totp.enable', 'totp.disable'])
    );
  });
});
