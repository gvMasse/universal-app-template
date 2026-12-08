import { sql } from 'drizzle-orm';
import type { Db } from '@app/db';

export interface Health {
  status: 'ok' | 'down';
  database: 'ok' | 'down';
}

/** What an outside uptime checker needs: the app answers and can reach Postgres. */
export async function checkHealth(db: Db): Promise<Health> {
  try {
    await db.execute(sql`select 1`);
    return { status: 'ok', database: 'ok' };
  } catch {
    return { status: 'down', database: 'down' };
  }
}
