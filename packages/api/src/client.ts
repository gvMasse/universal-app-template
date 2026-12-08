import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server';
import superjson from 'superjson';
import type { AppRouter } from './router';
import { CLIENT_HEADER } from './shared';

export type { AppRouter } from './router';
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;
export type PublicUser = RouterOutputs['auth']['me'];
export type ItemView = RouterOutputs['item']['list'][number];

export interface ApiClientOptions {
  /** Origin of the web app that serves /api/trpc, e.g. http://localhost:3000. Empty: same origin. */
  baseUrl: string;
  /** Read on every request, so signing in or out needs no new client. */
  getToken: () => string | null;
  /** Who is calling, e.g. ios@1.2.0 or desktop@0.1.0; shows in the server log. */
  client: string;
}

export function createApiHeaders({ getToken, client }: Omit<ApiClientOptions, 'baseUrl'>) {
  const token = getToken();
  const base = { [CLIENT_HEADER]: client };
  return token ? { ...base, authorization: `Bearer ${token}` } : base;
}

/** The one typed client every surface (web, mobile, desktop) uses to reach the API. */
export function createApiClient({ baseUrl, getToken, client }: ApiClientOptions) {
  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: `${baseUrl}/api/trpc`,
        transformer: superjson,
        headers: () => createApiHeaders({ getToken, client })
      })
    ]
  });
}

export type ApiClient = ReturnType<typeof createApiClient>;
