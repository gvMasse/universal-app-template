import { describe, expect, it } from 'vitest';
import { createDb } from '@app/db';
import { checkHealth } from '../../src/services/health';
import { db } from './caller';

describe('health', () => {
  it('is ok when the database answers', async () => {
    expect(await checkHealth(db)).toEqual({ status: 'ok', database: 'ok' });
  });

  it('is down when the database cannot be reached', async () => {
    const unreachable = createDb('postgres://nobody:nothing@127.0.0.1:1/none');
    expect(await checkHealth(unreachable.db)).toEqual({ status: 'down', database: 'down' });
    await unreachable.sql.end();
  });
});
