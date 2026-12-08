import type { ErrorKind } from './trpc-error';

const ERROR_KEY = {
  network: 'errors.network',
  server: 'errors.server',
  'bad-request': 'errors.generic',
  'not-found': 'errors.notFound',
  unauthorized: 'errors.sessionExpired',
  forbidden: 'errors.generic',
  conflict: 'errors.generic',
  unknown: 'errors.generic'
} as const satisfies Record<ErrorKind, string>;

export function getErrorMessageKey(kind: ErrorKind) {
  return ERROR_KEY[kind];
}

export function shouldToastRefreshError(kind: ErrorKind, hasData: boolean) {
  return hasData && kind !== 'unauthorized';
}
