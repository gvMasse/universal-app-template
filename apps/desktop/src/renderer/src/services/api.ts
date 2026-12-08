import { QueryClient } from '@tanstack/react-query';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import { createApiClient, type AppRouter } from '@app/api/client';
import { API_URL } from '../constants/config';
import { getToken } from './session';

export const api = createApiClient({
  baseUrl: API_URL,
  getToken,
  client: `desktop-${window.desktop.platform}@${window.desktop.version}`
});

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: false } }
});

export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();
