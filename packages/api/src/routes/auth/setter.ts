import { eq } from 'drizzle-orm';
import { schema, type Db } from '@app/db';
import { SESSION_TTL_MS } from '../../constants/app';
import { createSessionToken, hashToken } from '../../services/token';

export async function createSession(db: Db, userId: string): Promise<string> {
  const token = createSessionToken();
  await db.insert(schema.session).values({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS)
  });
  return token;
}

export async function deleteSession(db: Db, token: string) {
  await db.delete(schema.session).where(eq(schema.session.tokenHash, hashToken(token)));
}
