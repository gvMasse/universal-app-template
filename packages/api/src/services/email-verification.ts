import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Locale } from '@app/db/locale';
import { type Db, schema } from '@app/db';
import {
  VERIFICATION_MAX_ATTEMPTS,
  VERIFICATION_RESEND_DELAY_MS,
  VERIFICATION_TTL_MS
} from '../constants/app';
import { getVerificationMail } from '../routes/auth/mapper';
import type { MailSender } from './mail';

const { emailVerification, user } = schema;

export type VerifyResult = 'verified' | 'code-invalid' | 'code-expired' | 'too-many-attempts';

export function generateCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

export function hashCode(userId: string, code: string): string {
  return createHash('sha256').update(`${userId}:${code}`).digest('hex');
}

function sameHash(a: string, b: string): boolean {
  return a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function canResend(sentAt: Date | null, now = new Date()): boolean {
  return !sentAt || now.getTime() - sentAt.getTime() >= VERIFICATION_RESEND_DELAY_MS;
}

export async function getLastSentAt(db: Db, userId: string): Promise<Date | null> {
  const [row] = await db
    .select({ sentAt: emailVerification.sentAt })
    .from(emailVerification)
    .where(eq(emailVerification.userId, userId));
  return row?.sentAt ?? null;
}

export async function sendVerificationCode(
  db: Db,
  mail: MailSender,
  recipient: { id: string; email: string; locale: Locale }
) {
  const code = generateCode();
  const now = new Date();
  const values = {
    codeHash: hashCode(recipient.id, code),
    attempts: 0,
    sentAt: now,
    expiresAt: new Date(now.getTime() + VERIFICATION_TTL_MS)
  };
  await db
    .insert(emailVerification)
    .values({ userId: recipient.id, ...values })
    .onConflictDoUpdate({ target: emailVerification.userId, set: values });
  await mail.send({ to: recipient.email, ...getVerificationMail(recipient.locale, code) });
}

export async function verifyCode(db: Db, userId: string, code: string): Promise<VerifyResult> {
  const [row] = await db
    .select()
    .from(emailVerification)
    .where(eq(emailVerification.userId, userId));
  if (!row || row.expiresAt < new Date()) return 'code-expired';
  if (row.attempts >= VERIFICATION_MAX_ATTEMPTS) return 'too-many-attempts';
  if (!sameHash(row.codeHash, hashCode(userId, code))) {
    await db
      .update(emailVerification)
      .set({ attempts: row.attempts + 1 })
      .where(eq(emailVerification.userId, userId));
    return 'code-invalid';
  }
  await db.update(user).set({ emailVerifiedAt: new Date() }).where(eq(user.id, userId));
  await db.delete(emailVerification).where(eq(emailVerification.userId, userId));
  return 'verified';
}
