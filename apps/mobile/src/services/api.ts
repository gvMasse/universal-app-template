import { Platform } from 'react-native';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import { createApiClient, type AppRouter } from '@app/api/client';
import { API_URL, APP_VERSION } from '../constants/config';
import { getToken } from './session';

export const api = createApiClient({
  baseUrl: API_URL,
  getToken,
  client: `${Platform.OS}@${APP_VERSION}`
});

export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();
