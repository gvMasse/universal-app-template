import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '../../services/api';
import { setToken } from '../../services/session';

export function useMe() {
  const trpc = useTRPC();
  const me = useQuery(trpc.auth.me.queryOptions());
  const expired = me.error?.data?.code === 'UNAUTHORIZED';
  useEffect(() => {
    if (expired) void setToken(null);
  }, [expired]);
  return me;
}

export function useItems() {
  const trpc = useTRPC();
  return useQuery(trpc.item.list.queryOptions());
}
