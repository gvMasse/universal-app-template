import { describe, expect, it } from 'vitest';
import {
  createItemInput,
  ITEM_TITLE_MAX,
  loginInput,
  readApiError,
  registerInput
} from '../../src/shared';
import { createApiHeaders } from '../../src/client';

describe('shared validation', () => {
  it('normalises the e-mail before checking it', () => {
    const parsed = loginInput.parse({ email: ' Me@Example.COM ', password: 'x' });
    expect(parsed.email).toBe('me@example.com');
    expect(loginInput.safeParse({ email: 'not-an-email', password: 'x' }).success).toBe(false);
  });

  it('asks for a password with a letter and a digit', () => {
    const base = { email: 'a@example.com', name: 'A', locale: 'en' };
    expect(registerInput.safeParse({ ...base, password: 'password1' }).success).toBe(true);
    expect(registerInput.safeParse({ ...base, password: 'password' }).success).toBe(false);
    expect(registerInput.safeParse({ ...base, password: 'pass1' }).success).toBe(false);
  });

  it('trims item titles and bounds their length', () => {
    const id = crypto.randomUUID();
    expect(createItemInput.parse({ id, title: '  x ' }).title).toBe('x');
    expect(createItemInput.safeParse({ id, title: '  ' }).success).toBe(false);
    const long = 'x'.repeat(ITEM_TITLE_MAX + 1);
    expect(createItemInput.safeParse({ id, title: long }).success).toBe(false);
    expect(createItemInput.safeParse({ id: 'nope', title: 'x' }).success).toBe(false);
  });

  it('reads only known error codes', () => {
    expect(readApiError({ message: 'email-taken' })).toBe('email-taken');
    expect(readApiError({ message: 'boom' })).toBeNull();
    expect(readApiError('nope')).toBeNull();
  });
});

describe('createApiHeaders', () => {
  it('names the client and adds the bearer token once signed in', () => {
    expect(createApiHeaders({ getToken: () => null, client: 'desktop@1.0.0' })).toEqual({
      'x-app-client': 'desktop@1.0.0'
    });
    expect(createApiHeaders({ getToken: () => 'abc', client: 'web' })).toEqual({
      'x-app-client': 'web',
      authorization: 'Bearer abc'
    });
  });
});
