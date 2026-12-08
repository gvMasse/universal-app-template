const IP_MAX_LENGTH = 64;

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

export function readClientIp(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || headers.get('x-real-ip')?.trim();
  return ip ? ip.slice(0, IP_MAX_LENGTH) : null;
}

const TRUSTED_FETCH_SITES = new Set(['same-origin', 'none']);

export function isSameOrigin(headers: Headers): boolean {
  const fetchSite = headers.get('sec-fetch-site');
  if (fetchSite) return TRUSTED_FETCH_SITES.has(fetchSite);
  const origin = headers.get('origin');
  if (!origin) return true;
  return URL.canParse(origin) && new URL(origin).host === headers.get('host');
}

const CLIENT_MAX_LENGTH = 40;

export function readClient(header: string | null): string | null {
  return header ? header.slice(0, CLIENT_MAX_LENGTH) : null;
}

export function readBearer(header: string | null): string | null {
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length) || null;
}
