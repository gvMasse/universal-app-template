import { and, count, desc, eq } from 'drizzle-orm';
import { schema, type Db } from '@app/db';

const { item } = schema;

export function listItems(db: Db, userId: string) {
  return db.select().from(item).where(eq(item.userId, userId)).orderBy(desc(item.createdAt));
}

export async function findItem(db: Db, userId: string, id: string) {
  const [row] = await db
    .select()
    .from(item)
    .where(and(eq(item.id, id), eq(item.userId, userId)));
  return row ?? null;
}

export async function countItems(db: Db, userId: string): Promise<number> {
  const [row] = await db.select({ total: count() }).from(item).where(eq(item.userId, userId));
  return row?.total ?? 0;
}
