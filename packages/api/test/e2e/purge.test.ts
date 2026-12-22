import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { schema } from '@app/db';
import { PURGE_GRACE_MS } from '../../src/constants/app';
import { purgeExpired } from '../../src/services/purge';
import { db, registerUser } from './caller';

const { session } = schema;

async function addSession(userId: string, expiresAt: Date) {
  const tokenHash = crypto.randomUUID();
  await db.insert(session).values({ tokenHash, userId, expiresAt });
  return tokenHash;
}

describe('purge', () => {
  it('deletes sessions past the grace period and keeps the others', async () => {
    const { user, api } = await registerUser('purge');
    const now = Date.now();
    const old = await addSession(user.id, new Date(now - PURGE_GRACE_MS - 1000));
    const recent = await addSession(user.id, new Date(now - 1000));

    await purgeExpired(db, now);

    const rows = await db.select().from(session).where(eq(session.userId, user.id));
    const left = rows.map(row => row.tokenHash);
    expect(left).toHaveLength(2);
    expect(left).toContain(recent);
    expect(left).not.toContain(old);
    expect(await api.item.list()).toEqual([]);
  });

  it('deletes old rate limit windows and has nothing left to do the second time', async () => {
    const key = `purge:${crypto.randomUUID()}`;
    const now = Date.now();
    await db.insert(schema.rateLimit).values([
      { key, windowStart: new Date(now - PURGE_GRACE_MS - 1000) },
      { key, windowStart: new Date(now) }
    ]);

    expect((await purgeExpired(db, now)).rateLimits).toBeGreaterThanOrEqual(1);
    expect(await purgeExpired(db, now)).toMatchObject({ sessions: 0, rateLimits: 0 });
    const left = await db.select().from(schema.rateLimit).where(eq(schema.rateLimit.key, key));
    expect(left).toHaveLength(1);
  });
});
