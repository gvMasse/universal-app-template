import { asc, eq } from 'drizzle-orm';
import { schema, type Db } from '@app/db';

const { item, user } = schema;

/** Everything the account holds about the person (GDPR articles 15 and 20), as plain JSON. */
export async function getAccountExport(db: Db, userId: string, now = new Date()) {
  const [account] = await db
    .select({
      email: user.email,
      name: user.name,
      locale: user.locale,
      emailVerifiedAt: user.emailVerifiedAt,
      createdAt: user.createdAt
    })
    .from(user)
    .where(eq(user.id, userId));
  if (!account) return null;
  const items = await db
    .select({ title: item.title, createdAt: item.createdAt })
    .from(item)
    .where(eq(item.userId, userId))
    .orderBy(asc(item.createdAt));
  return { exportedAt: now, account, items };
}
