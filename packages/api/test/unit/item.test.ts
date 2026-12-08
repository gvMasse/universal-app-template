import { describe, expect, it } from 'vitest';
import { canAddItem } from '../../src/routes/item/check';
import { mapItem } from '../../src/routes/item/mapper';
import { getAppRelease } from '../../src/routes/meta/getter';
import { hashToken } from '../../src/services/token';
import { getWindowStart } from '../../src/services/rate-limit';

describe('items', () => {
  it('stops adding at the limit', () => {
    expect(canAddItem(0, 2)).toBe(true);
    expect(canAddItem(1, 2)).toBe(true);
    expect(canAddItem(2, 2)).toBe(false);
  });

  it('keeps the owner out of the view', () => {
    const createdAt = new Date();
    const row = { id: 'i', userId: 'u', title: 't', createdAt, updatedAt: createdAt };
    expect(mapItem(row)).toEqual({ id: 'i', title: 't', createdAt });
  });
});

describe('getAppRelease', () => {
  it('falls back to the default version and ignores malformed values', () => {
    expect(getAppRelease({}).minAppVersion).toBe('1.0.0');
    expect(getAppRelease({ MIN_APP_VERSION: 'two' }).minAppVersion).toBe('1.0.0');
    expect(getAppRelease({ MIN_APP_VERSION: '2.1.0' })).toMatchObject({
      minAppVersion: '2.1.0',
      latestAppVersion: '2.1.0'
    });
  });
});

describe('hashToken', () => {
  it('is stable and not the token itself', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toContain('abc');
  });
});

describe('getWindowStart', () => {
  it('groups hits of the same minute into one window', () => {
    const rule = { limit: 5, windowMs: 60_000 };
    expect(getWindowStart(rule, 120_001).getTime()).toBe(120_000);
    expect(getWindowStart(rule, 180_000).getTime()).toBe(180_000);
  });
});
