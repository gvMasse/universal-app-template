import { and, eq } from 'drizzle-orm';
import { schema, type Db } from '@app/db';

const { item } = schema;

export interface NewItem {
  id: string;
  userId: string;
  title: string;
}

/** Inserting twice with the same id is a no-op, so a client can safely retry a create. */
export async function insertItem(db: Db, values: NewItem) {
  const [created] = await db.insert(item).values(values).onConflictDoNothing().returning();
  return created ?? null;
}

export async function deleteItem(db: Db, userId: string, id: string) {
  await db.delete(item).where(and(eq(item.id, id), eq(item.userId, userId)));
}
