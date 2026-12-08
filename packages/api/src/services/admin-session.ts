import { and, eq, gt } from 'drizzle-orm';
import { schema, verifyPassword, type Db } from '@app/db';
import { ADMIN_SESSION_TTL_MS, RATE_LIMITS } from '../constants/app';
import {
  checkSecondFactor,
  createLoginChallenge,
  endLoginChallenge,
  spendLoginChallenge,
  type SecondFactorMethod
} from './admin-two-factor';
import { recordAudit, type AuditActor } from './audit';
import { hitRateLimit, isRateLimited } from './rate-limit';
import { createSessionToken, hashToken } from './token';

export interface AdminSignIn {
  email: string;
  password: string;
  ip: string | null;
}

export type AdminSignInResult =
  | { ok: true; token: string; expiresAt: Date }
  | { ok: false; reason: 'invalid' | 'rate-limited' }
  | { ok: false; reason: 'two-factor'; challenge: string };

export type SecondFactorResult =
  { ok: true; token: string; expiresAt: Date } | { ok: false; reason: 'invalid' | 'expired' };

const failureKey = (email: string) => `admin-login:email:${email}`;

async function isBlocked(db: Db, email: string, ip: string | null) {
  if (await isRateLimited(db, failureKey(email), RATE_LIMITS.adminLoginFailures)) return true;
  if (ip === null) return false;
  const attempts = await hitRateLimit(db, `admin-login:ip:${ip}`, RATE_LIMITS.adminLoginIp);
  return attempts > RATE_LIMITS.adminLoginIp.limit;
}

async function findAdmin(db: Db, email: string, password: string) {
  const [found] = await db.select().from(schema.admin).where(eq(schema.admin.email, email));
  if (!found || !(await verifyPassword(password, found.passwordHash))) return null;
  return found;
}

export async function createAdminSession(db: Db, adminId: string, now = Date.now()) {
  const token = createSessionToken();
  const expiresAt = new Date(now + ADMIN_SESSION_TTL_MS);
  await db.insert(schema.adminSession).values({ tokenHash: hashToken(token), adminId, expiresAt });
  return { token, expiresAt };
}

export async function signInAdmin(db: Db, input: AdminSignIn): Promise<AdminSignInResult> {
  const email = input.email.trim().toLowerCase();
  if (await isBlocked(db, email, input.ip)) return { ok: false, reason: 'rate-limited' };

  const found = await findAdmin(db, email, input.password);
  if (!found) {
    await hitRateLimit(db, failureKey(email), RATE_LIMITS.adminLoginFailures);
    return { ok: false, reason: 'invalid' };
  }

  if (found.totpEnabledAt && found.totpSecret)
    return { ok: false, reason: 'two-factor', challenge: await createLoginChallenge(db, found.id) };
  return completeSignIn(db, found, input.ip, 'password');
}

async function completeSignIn(
  db: Db,
  actor: AuditActor,
  ip: string | null,
  method: 'password' | SecondFactorMethod
): Promise<Extract<SecondFactorResult, { ok: true }>> {
  await db
    .update(schema.admin)
    .set({ lastLoginAt: new Date() })
    .where(eq(schema.admin.id, actor.id));
  await recordAudit(db, actor, ip, { action: 'login', details: { method } });
  return { ok: true, ...(await createAdminSession(db, actor.id)) };
}

/** Second login step: the code from the authenticator app, or a recovery code. */
export async function verifyAdminSecondFactor(
  db: Db,
  input: { challenge: string; code: string; ip: string | null }
): Promise<SecondFactorResult> {
  const adminId = await spendLoginChallenge(db, input.challenge);
  if (!adminId) {
    await endLoginChallenge(db, input.challenge);
    return { ok: false, reason: 'expired' };
  }
  const method = await checkSecondFactor(db, adminId, input.code);
  if (!method) return { ok: false, reason: 'invalid' };
  await endLoginChallenge(db, input.challenge);
  const [actor] = await db
    .select({ id: schema.admin.id, email: schema.admin.email })
    .from(schema.admin)
    .where(eq(schema.admin.id, adminId));
  if (!actor) return { ok: false, reason: 'expired' };
  return completeSignIn(db, actor, input.ip, method);
}

export async function getAdminSession(db: Db, token: string | null): Promise<AuditActor | null> {
  if (!token) return null;
  const [row] = await db
    .select({ id: schema.admin.id, email: schema.admin.email })
    .from(schema.adminSession)
    .innerJoin(schema.admin, eq(schema.admin.id, schema.adminSession.adminId))
    .where(
      and(
        eq(schema.adminSession.tokenHash, hashToken(token)),
        gt(schema.adminSession.expiresAt, new Date())
      )
    );
  return row ?? null;
}

export async function signOutAdmin(db: Db, token: string | null, ip: string | null) {
  const actor = await getAdminSession(db, token);
  if (!actor || !token) return;
  await db.delete(schema.adminSession).where(eq(schema.adminSession.tokenHash, hashToken(token)));
  await recordAudit(db, actor, ip, { action: 'logout' });
}
