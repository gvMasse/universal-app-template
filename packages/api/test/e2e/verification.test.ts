import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { schema } from '@app/db';
import { db, registerUser, sentMail } from './caller';

describe('email verification', () => {
  it('sends a code in the user language and verifies the account with it', async () => {
    const { email, user, api } = await registerUser('verify', 'fr');
    expect(user.emailVerifiedAt).toBeNull();
    const message = sentMail.messages.findLast(item => item.to === email);
    expect(message?.subject).toBe('Votre code de vérification');

    const verified = await api.auth.verifyEmail({ code: sentMail.codeFor(email) });
    expect(verified.emailVerifiedAt).toBeInstanceOf(Date);
    expect((await api.auth.me()).emailVerifiedAt).toBeInstanceOf(Date);
  });

  it('refuses a wrong code and locks after five attempts', async () => {
    const { email, api } = await registerUser('wrong');
    const right = sentMail.codeFor(email);
    const wrong = right === '000000' ? '111111' : '000000';
    await expect(api.auth.verifyEmail({ code: wrong })).rejects.toMatchObject({
      message: 'code-invalid'
    });
    for (let i = 0; i < 4; i++) await api.auth.verifyEmail({ code: wrong }).catch(() => undefined);
    await expect(api.auth.verifyEmail({ code: right })).rejects.toMatchObject({
      message: 'too-many-attempts'
    });
  });

  it('rejects an expired code and waits a minute between resends', async () => {
    const { email, user, api } = await registerUser('expired');
    await db
      .update(schema.emailVerification)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(schema.emailVerification.userId, user.id));
    await expect(api.auth.verifyEmail({ code: sentMail.codeFor(email) })).rejects.toMatchObject({
      message: 'code-expired'
    });
    await expect(api.auth.resendVerification()).rejects.toMatchObject({
      message: 'resend-too-soon'
    });

    await db
      .update(schema.emailVerification)
      .set({ sentAt: new Date(Date.now() - 2 * 60 * 1000) })
      .where(eq(schema.emailVerification.userId, user.id));
    const before = sentMail.messages.length;
    await expect(api.auth.resendVerification()).resolves.toEqual({ sent: true });
    expect(sentMail.messages.length).toBe(before + 1);
    await expect(api.auth.verifyEmail({ code: sentMail.codeFor(email) })).resolves.toBeDefined();
    await expect(api.auth.resendVerification()).resolves.toEqual({ sent: false });
  });
});
