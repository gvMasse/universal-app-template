import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { schema, type Db } from '@app/db';
import { recordAudit, type AuditActor } from './audit';
import { createSessionToken, hashToken } from './token';
import {
  createRecoveryCodes,
  createTotpSecret,
  getOtpauthUri,
  normalizeRecoveryCode,
  verifyTotp
} from './totp';

const { admin, adminLoginChallenge, adminRecoveryCode } = schema;

const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const CHALLENGE_MAX_ATTEMPTS = 5;

const recoveryHash = (adminId: string, code: string) =>
  hashToken(`${adminId}:${normalizeRecoveryCode(code)}`);

export async function createLoginChallenge(db: Db, adminId: string): Promise<string> {
  const token = createSessionToken();
  await db.insert(adminLoginChallenge).values({
    tokenHash: hashToken(token),
    adminId,
    expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS)
  });
  return token;
}

async function acceptTotp(db: Db, adminId: string, code: string): Promise<boolean> {
  const [row] = await db
    .select({ secret: admin.totpSecret, lastStep: admin.totpLastStep })
    .from(admin)
    .where(eq(admin.id, adminId));
  if (!row?.secret) return false;
  const step = verifyTotp(row.secret, code, { now: new Date(), lastStep: row.lastStep });
  if (step === null) return false;
  await db.update(admin).set({ totpLastStep: step }).where(eq(admin.id, adminId));
  return true;
}

async function acceptRecoveryCode(db: Db, adminId: string, code: string): Promise<boolean> {
  const used = await db
    .update(adminRecoveryCode)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(adminRecoveryCode.adminId, adminId),
        eq(adminRecoveryCode.codeHash, recoveryHash(adminId, code)),
        isNull(adminRecoveryCode.usedAt)
      )
    )
    .returning({ adminId: adminRecoveryCode.adminId });
  return used.length > 0;
}

export type SecondFactorMethod = 'totp' | 'recovery-code';

/** The code from the app, or else a recovery code. Null when neither matches. */
export async function checkSecondFactor(
  db: Db,
  adminId: string,
  code: string
): Promise<SecondFactorMethod | null> {
  if (await acceptTotp(db, adminId, code)) return 'totp';
  if (await acceptRecoveryCode(db, adminId, code)) return 'recovery-code';
  return null;
}

/**
 * Spends one attempt of a login challenge. Returns its admin when it is still usable; a
 * challenge past its attempts or its five minutes is gone, and the password is asked again.
 */
export async function spendLoginChallenge(db: Db, challenge: string) {
  const [row] = await db
    .update(adminLoginChallenge)
    .set({ attempts: sql`${adminLoginChallenge.attempts} + 1` })
    .where(
      and(
        eq(adminLoginChallenge.tokenHash, hashToken(challenge)),
        gt(adminLoginChallenge.expiresAt, new Date())
      )
    )
    .returning({ adminId: adminLoginChallenge.adminId, attempts: adminLoginChallenge.attempts });
  if (!row || row.attempts > CHALLENGE_MAX_ATTEMPTS) return null;
  return row.adminId;
}

export async function endLoginChallenge(db: Db, challenge: string) {
  await db
    .delete(adminLoginChallenge)
    .where(eq(adminLoginChallenge.tokenHash, hashToken(challenge)));
}

export async function getTwoFactorStatus(db: Db, adminId: string) {
  const [row] = await db
    .select({ enabledAt: admin.totpEnabledAt })
    .from(admin)
    .where(eq(admin.id, adminId));
  const left = await db
    .select({ hash: adminRecoveryCode.codeHash })
    .from(adminRecoveryCode)
    .where(and(eq(adminRecoveryCode.adminId, adminId), isNull(adminRecoveryCode.usedAt)));
  return { enabledAt: row?.enabledAt ?? null, recoveryCodesLeft: left.length };
}

/** A new secret waits as pending until a first code proves the app has it. */
export async function startTwoFactor(db: Db, actor: AuditActor) {
  const secret = createTotpSecret();
  await db.update(admin).set({ totpPendingSecret: secret }).where(eq(admin.id, actor.id));
  return { secret, uri: getOtpauthUri(secret, actor.email) };
}

async function replaceRecoveryCodes(db: Db, adminId: string): Promise<string[]> {
  const codes = createRecoveryCodes();
  await db.delete(adminRecoveryCode).where(eq(adminRecoveryCode.adminId, adminId));
  await db
    .insert(adminRecoveryCode)
    .values(codes.map(code => ({ adminId, codeHash: recoveryHash(adminId, code) })));
  return codes;
}

/** Turns two-factor login on and returns the recovery codes, shown once. */
export async function confirmTwoFactor(
  db: Db,
  actor: AuditActor,
  { code, ip }: { code: string; ip: string | null }
): Promise<string[] | null> {
  const [row] = await db
    .select({ pending: admin.totpPendingSecret })
    .from(admin)
    .where(eq(admin.id, actor.id));
  if (!row?.pending) return null;
  const step = verifyTotp(row.pending, code, { now: new Date(), lastStep: null });
  if (step === null) return null;
  await db
    .update(admin)
    .set({
      totpSecret: row.pending,
      totpPendingSecret: null,
      totpEnabledAt: new Date(),
      totpLastStep: step
    })
    .where(eq(admin.id, actor.id));
  await recordAudit(db, actor, ip, { action: 'totp.enable' });
  return replaceRecoveryCodes(db, actor.id);
}

/** Needs a current code (or a recovery code), so a stolen session alone cannot turn it off. */
export async function disableTwoFactor(
  db: Db,
  actor: AuditActor,
  { code, ip }: { code: string; ip: string | null }
): Promise<boolean> {
  if (!(await checkSecondFactor(db, actor.id, code))) return false;
  await db
    .update(admin)
    .set({ totpSecret: null, totpPendingSecret: null, totpEnabledAt: null, totpLastStep: null })
    .where(eq(admin.id, actor.id));
  await db.delete(adminRecoveryCode).where(eq(adminRecoveryCode.adminId, actor.id));
  await recordAudit(db, actor, ip, { action: 'totp.disable' });
  return true;
}
