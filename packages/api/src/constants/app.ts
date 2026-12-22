export const DEFAULT_APP_VERSION = '1.0.0';

export const STORE_URLS = {
  ios: 'https://example.com/app/app-store',
  android: 'https://example.com/app/google-play'
} as const;

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const ADMIN_COOKIE = 'app_admin';

export const VERIFICATION_TTL_MS = 30 * 60 * 1000;
export const VERIFICATION_RESEND_DELAY_MS = 60 * 1000;
export const VERIFICATION_MAX_ATTEMPTS = 5;

export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

export const PURGE_GRACE_MS = 24 * 60 * 60 * 1000;

export const ITEM_LIMIT = 200;

const MINUTE_MS = 60 * 1000;

export interface RateRule {
  limit: number;
  windowMs: number;
}

export const RATE_LIMITS = {
  loginFailures: { limit: 10, windowMs: 15 * MINUTE_MS },
  loginIp: { limit: 30, windowMs: 15 * MINUTE_MS },
  registerIp: { limit: 10, windowMs: 60 * MINUTE_MS },
  adminLoginFailures: { limit: 5, windowMs: 15 * MINUTE_MS },
  adminLoginIp: { limit: 20, windowMs: 15 * MINUTE_MS },
  verificationResend: { limit: 5, windowMs: 60 * MINUTE_MS }
} as const satisfies Record<string, RateRule>;
