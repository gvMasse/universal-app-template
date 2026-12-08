import { TRPCError } from '@trpc/server';
import { eq } from 'drizzle-orm';
import { schema, type Db } from '@app/db';

export async function getUserRow(db: Db, userId: string) {
  const [found] = await db.select().from(schema.user).where(eq(schema.user.id, userId));
  if (!found) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return found;
}

export async function findUserByEmail(db: Db, email: string) {
  const [found] = await db.select().from(schema.user).where(eq(schema.user.email, email));
  return found ?? null;
}
