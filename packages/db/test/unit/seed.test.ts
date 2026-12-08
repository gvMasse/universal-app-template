import { describe, expect, it } from 'vitest';
import { DEMO_ADMIN, DEMO_ITEMS, DEMO_USER } from '../../src/seed/account';

describe('seed accounts', () => {
  it('only uses addresses that cannot receive real mail', () => {
    for (const email of [DEMO_USER.email, DEMO_ADMIN.email])
      expect(email.endsWith('@example.com')).toBe(true);
  });

  it('gives the demo user distinct items', () => {
    expect(new Set(DEMO_ITEMS).size).toBe(DEMO_ITEMS.length);
  });
});
