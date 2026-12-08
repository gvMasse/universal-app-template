import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDb } from '../src';
import { readDatabaseUrl } from './env';

const { db, sql } = createDb(readDatabaseUrl());
await migrate(db, { migrationsFolder: new URL('../migrations', import.meta.url).pathname });
await sql.end();
console.log('migrations applied');
