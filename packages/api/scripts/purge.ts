import { createDb } from '@app/db';
import { logger } from '../src/services/logger';
import { purgeExpired } from '../src/services/purge';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is missing, copy config/.env.example to config/.env');

const { db, sql } = createDb(url);
try {
  logger.info('purge done', await purgeExpired(db));
} finally {
  await sql.end();
}
