import { randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { createDb, hashPassword } from '../src';
import { admin, adminSession } from '../src/schema';
import { readDatabaseUrl } from './env';

const [email, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(' ').trim();
if (!email?.includes('@') || !name) {
  console.error('usage: bun run admin:create <email> <name>');
  process.exit(1);
}

const password = randomBytes(12).toString('base64url');
const passwordHash = await hashPassword(password);
const { db, sql } = createDb(readDatabaseUrl());
const [row] = await db
  .insert(admin)
  .values({ email: email.toLowerCase(), name, passwordHash })
  .onConflictDoUpdate({ target: admin.email, set: { name, passwordHash } })
  .returning({ id: admin.id });
if (row) await db.delete(adminSession).where(eq(adminSession.adminId, row.id));
await sql.end();

console.log(`admin ${email.toLowerCase()} ready, password: ${password}`);
