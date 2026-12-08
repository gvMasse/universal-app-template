import { describe, expect, it } from 'vitest';
import { caller } from './caller';

describe('meta', () => {
  it('serves the app versions and the server time to every client', async () => {
    const meta = await caller().meta.get();
    expect(meta.minAppVersion).toMatch(/^\d+\.\d+\.\d+$/);
    expect(meta.serverTime).toBeInstanceOf(Date);
  });
});
