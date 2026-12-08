import { count, desc, eq } from 'drizzle-orm';
import { schema, type Db } from '@app/db';

const { adminAudit, item, user } = schema;

export function listUsers(db: Db, limit: number) {
  return db
    .select({
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerifiedAt: user.emailVerifiedAt,
      createdAt: user.createdAt,
      items: count(item.id)
    })
    .from(user)
    .leftJoin(item, eq(item.userId, user.id))
    .groupBy(user.id)
    .orderBy(desc(user.createdAt))
    .limit(limit);
}

export function listAudit(db: Db, limit: number) {
  return db.select().from(adminAudit).orderBy(desc(adminAudit.at)).limit(limit);
}
