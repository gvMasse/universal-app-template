import { and, eq, lt, sql } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { schema, type Db } from '@app/db';
import type { RateRule } from '../constants/app';

export function getWindowStart(rule: RateRule, now: number): Date {
  return new Date(Math.floor(now / rule.windowMs) * rule.windowMs);
}

export async function hitRateLimit(db: Db, key: string, rule: RateRule, now = Date.now()) {
  const [row] = await db
    .insert(schema.rateLimit)
    .values({ key, windowStart: getWindowStart(rule, now) })
    .onConflictDoUpdate({
      target: [schema.rateLimit.key, schema.rateLimit.windowStart],
      set: { count: sql`${schema.rateLimit.count} + 1` }
    })
    .returning({ count: schema.rateLimit.count });
  return row?.count ?? 0;
}

export async function isRateLimited(db: Db, key: string, rule: RateRule, now = Date.now()) {
  const [row] = await db
    .select({ count: schema.rateLimit.count })
    .from(schema.rateLimit)
    .where(
      and(
        eq(schema.rateLimit.key, key),
        eq(schema.rateLimit.windowStart, getWindowStart(rule, now))
      )
    );
  return (row?.count ?? 0) >= rule.limit;
}

export async function consumeRateLimit(db: Db, key: string | null, rule: RateRule) {
  if (key === null) return;
  if ((await hitRateLimit(db, key, rule)) > rule.limit)
    throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'rate-limited' });
}

export async function purgeRateLimits(db: Db, before: Date) {
  await db.delete(schema.rateLimit).where(lt(schema.rateLimit.windowStart, before));
}
