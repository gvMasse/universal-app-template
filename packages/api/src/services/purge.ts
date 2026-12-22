import { lt } from 'drizzle-orm';
import { schema, type Db } from '@app/db';
import { PURGE_GRACE_MS } from '../constants/app';

const { adminLoginChallenge, adminSession, emailVerification, rateLimit, session } = schema;

/** Deletes rows that stopped being useful more than a day ago. Safe to run twice. */
export async function purgeExpired(db: Db, now = Date.now()) {
  const before = new Date(now - PURGE_GRACE_MS);
  const [sessions, adminSessions, challenges, verifications, rateLimits] = await Promise.all([
    db.delete(session).where(lt(session.expiresAt, before)),
    db.delete(adminSession).where(lt(adminSession.expiresAt, before)),
    db.delete(adminLoginChallenge).where(lt(adminLoginChallenge.expiresAt, before)),
    db.delete(emailVerification).where(lt(emailVerification.expiresAt, before)),
    db.delete(rateLimit).where(lt(rateLimit.windowStart, before))
  ]);
  return {
    sessions: sessions.count,
    adminSessions: adminSessions.count,
    challenges: challenges.count,
    verifications: verifications.count,
    rateLimits: rateLimits.count
  };
}
