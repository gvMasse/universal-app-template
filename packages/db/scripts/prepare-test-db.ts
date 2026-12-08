import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { createDb } from '../src';
import { runSeed } from '../src/seed/run';
import { readDatabaseUrl } from './env';

const mainUrl = readDatabaseUrl();
const testUrl = new URL(mainUrl);
testUrl.pathname = '/app_test';

const admin = postgres(mainUrl, { max: 1 });
const [exists] = await admin`select 1 from pg_database where datname = 'app_test'`;
if (!exists) await admin`create database app_test`;
await admin.end();

const { db, sql } = createDb(testUrl.toString());
await migrate(db, { migrationsFolder: new URL('../migrations', import.meta.url).pathname });
await runSeed(db);
await sql.end();
console.log('app_test ready');
