import { describe, expect, it } from 'vitest';
import { isSameOrigin, readBearer, readClient, readClientIp, readCookie } from '@/utils/request';

describe('isSameOrigin', () => {
  it('trusts the browser fetch metadata first', () => {
    expect(isSameOrigin(new Headers({ 'sec-fetch-site': 'same-origin' }))).toBe(true);
    expect(isSameOrigin(new Headers({ 'sec-fetch-site': 'none' }))).toBe(true);
    expect(isSameOrigin(new Headers({ 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(isSameOrigin(new Headers({ 'sec-fetch-site': 'same-site' }))).toBe(false);
  });

  it('falls back to comparing origin and host', () => {
    const host = 'localhost:3000';
    expect(isSameOrigin(new Headers({ host, origin: 'http://localhost:3000' }))).toBe(true);
    expect(isSameOrigin(new Headers({ host, origin: 'https://evil.example' }))).toBe(false);
    expect(isSameOrigin(new Headers({ host, origin: 'null' }))).toBe(false);
    expect(isSameOrigin(new Headers({ host }))).toBe(true);
  });
});

describe('readClientIp', () => {
  it('takes the first forwarded address', () => {
    const headers = new Headers({ 'x-forwarded-for': ' 203.0.113.4 , 10.0.0.1' });
    expect(readClientIp(headers)).toBe('203.0.113.4');
  });

  it('falls back to x-real-ip, then null', () => {
    expect(readClientIp(new Headers({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2');
    expect(readClientIp(new Headers())).toBeNull();
  });
});

describe('readCookie', () => {
  it('finds and decodes a cookie', () => {
    expect(readCookie('a=1; app_admin=x%3Dy', 'app_admin')).toBe('x=y');
    expect(readCookie(null, 'app_admin')).toBeUndefined();
  });
});

describe('readBearer and readClient', () => {
  it('reads a bearer token and nothing else', () => {
    expect(readBearer('Bearer abc')).toBe('abc');
    expect(readBearer('Bearer ')).toBeNull();
    expect(readBearer('Basic abc')).toBeNull();
    expect(readBearer(null)).toBeNull();
  });

  it('caps the client name', () => {
    expect(readClient('x'.repeat(60))).toHaveLength(40);
    expect(readClient(null)).toBeNull();
  });
});
