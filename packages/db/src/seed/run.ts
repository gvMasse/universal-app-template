import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import type { Db } from '../services/client';
import { hashPassword } from '../services/password';
import * as s from '../schema';
import { DEMO_ADMIN, DEMO_ITEMS, DEMO_USER } from './account';

async function reset(db: Db) {
  await db.execute(sql`truncate table
    item, email_verification, session, "user",
    admin_audit, admin_session, admin_recovery_code, admin_login_challenge, admin, rate_limit
    restart identity cascade`);
}

const MINUTE_MS = 60_000;

async function seedUser(db: Db) {
  const { password, ...profile } = DEMO_USER;
  const [created] = await db
    .insert(s.user)
    .values({ ...profile, passwordHash: await hashPassword(password), emailVerifiedAt: new Date() })
    .returning({ id: s.user.id });
  if (!created) throw new Error('failed to insert the demo user');
  const now = Date.now();
  await db.insert(s.item).values(
    DEMO_ITEMS.map((title, index) => ({
      id: randomUUID(),
      userId: created.id,
      title,
      createdAt: new Date(now - (DEMO_ITEMS.length - index) * MINUTE_MS)
    }))
  );
}

async function seedAdmin(db: Db) {
  const { password, ...profile } = DEMO_ADMIN;
  await db.insert(s.admin).values({ ...profile, passwordHash: await hashPassword(password) });
}

export async function runSeed(db: Db) {
  await reset(db);
  await seedUser(db);
  await seedAdmin(db);
}
