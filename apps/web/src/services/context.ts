import { ADMIN_COOKIE, type Context } from '@app/api';
import { CLIENT_HEADER } from '@app/api/shared';
import { isSameOrigin, readBearer, readClient, readClientIp, readCookie } from '@/utils/request';
import { getDb } from './db';
import { getMail } from './mail';

function readAdminToken(headers: Headers): string | null {
  if (!isSameOrigin(headers)) return null;
  return readCookie(headers.get('cookie'), ADMIN_COOKIE) ?? null;
}

export function createContextFromHeaders(headers: Headers): Context {
  return {
    db: getDb(),
    sessionToken: readBearer(headers.get('authorization')),
    adminToken: readAdminToken(headers),
    ip: readClientIp(headers),
    mail: getMail(),
    client: readClient(headers.get(CLIENT_HEADER))
  };
}
