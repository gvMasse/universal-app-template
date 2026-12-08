import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { createDb } from '@app/db';
import { runSeed } from '@app/db/seed';
import { getTestDatabaseUrl } from './database';

export default async function setup() {
  const testUrl = getTestDatabaseUrl();
  const admin = postgres(process.env.DATABASE_URL ?? '', { max: 1 });
  const [exists] = await admin`select 1 from pg_database where datname = 'app_test'`;
  if (!exists) await admin`create database app_test`;
  await admin.end();

  const { db, sql } = createDb(testUrl);
  await migrate(db, {
    migrationsFolder: new URL('../../../db/migrations', import.meta.url).pathname
  });
  await runSeed(db);
  await sql.end();
}
