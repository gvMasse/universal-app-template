'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { setToken } from '@/services/session';
import { useTRPC } from '@/services/trpc';

export function useMe() {
  const trpc = useTRPC();
  const me = useQuery(trpc.auth.me.queryOptions());
  const expired = me.error?.data?.code === 'UNAUTHORIZED';
  useEffect(() => {
    if (expired) setToken(null);
  }, [expired]);
  return me;
}

export function useItems() {
  const trpc = useTRPC();
  return useQuery(trpc.item.list.queryOptions());
}
