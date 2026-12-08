import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '@app/api';
import { CLIENT_HEADER } from '@app/api/shared';
import { createContextFromHeaders } from '@/services/context';

// Users authenticate with a bearer token, never a cookie, so any origin may call: this is what
// lets the Expo web build and the Electron renderer reach the API. Admin calls rely on a
// SameSite=Strict cookie and are refused cross-site in createContextFromHeaders.
const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': `authorization, content-type, trpc-accept, ${CLIENT_HEADER}`,
  'access-control-allow-methods': 'GET, POST, OPTIONS'
};

async function handler(request: Request) {
  const response = await fetchRequestHandler({
    endpoint: '/api/trpc',
    req: request,
    router: appRouter,
    createContext: () => createContextFromHeaders(request.headers),
    onError: ({ path, error }) => {
      if (error.code === 'INTERNAL_SERVER_ERROR') console.error(`tRPC ${path ?? '?'}`, error);
    }
  });
  for (const [key, value] of Object.entries(CORS_HEADERS)) response.headers.set(key, value);
  return response;
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export { handler as GET, handler as POST };
