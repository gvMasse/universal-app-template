import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '../services/api';
import { useToken } from '../services/session';
import { expireSession, isUnauthorized } from '../services/session-guard';

export function useSession() {
  const token = useToken();
  const trpc = useTRPC();
  const me = useQuery(
    trpc.auth.me.queryOptions(undefined, { enabled: token !== null, retry: false })
  );

  useEffect(() => {
    if (isUnauthorized(me.error)) void expireSession();
  }, [me.error]);

  return { token, user: token ? me.data : undefined, isLoggedIn: token !== null };
}
