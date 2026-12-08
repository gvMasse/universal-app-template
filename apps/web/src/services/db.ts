import { createDb, type Db } from '@app/db';
import { env } from '@/constants/env';

declare global {
  var appDb: Db | undefined;
}

export function getDb(): Db {
  globalThis.appDb ??= createDb(env.databaseUrl).db;
  return globalThis.appDb;
}
