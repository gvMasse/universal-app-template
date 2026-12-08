import { and, eq, gt } from 'drizzle-orm';
import { schema, type Db } from '@app/db';
import { hashToken } from './token';

const { session } = schema;

export async function getSessionUserId(db: Db, token: string | null): Promise<string | null> {
  if (!token) return null;
  const [row] = await db
    .select({ userId: session.userId })
    .from(session)
    .where(and(eq(session.tokenHash, hashToken(token)), gt(session.expiresAt, new Date())));
  return row?.userId ?? null;
}
