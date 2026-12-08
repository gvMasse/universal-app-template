'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/services/trpc';

export function useTwoFactor() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: trpc.adminSecurity.status.queryKey() });
  return {
    status: useQuery(trpc.adminSecurity.status.queryOptions()),
    start: useMutation(trpc.adminSecurity.start.mutationOptions()),
    confirm: useMutation(trpc.adminSecurity.confirm.mutationOptions({ onSuccess: refresh })),
    disable: useMutation(trpc.adminSecurity.disable.mutationOptions({ onSuccess: refresh }))
  };
}

export type TwoFactor = ReturnType<typeof useTwoFactor>;
