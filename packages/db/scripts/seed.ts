import { createDb } from '../src';
import { runSeed } from '../src/seed/run';
import { readDatabaseUrl } from './env';

const { db, sql } = createDb(readDatabaseUrl());
await runSeed(db);
await sql.end();
console.log('seed done');
