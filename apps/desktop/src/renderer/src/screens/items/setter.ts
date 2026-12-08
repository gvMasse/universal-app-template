import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, useTRPC } from '../../services/api';
import { setToken } from '../../services/session';

export function useItemActions() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: trpc.item.list.queryKey() });
  return {
    create: useMutation(trpc.item.create.mutationOptions({ onSuccess: refresh })),
    remove: useMutation(trpc.item.remove.mutationOptions({ onSuccess: refresh }))
  };
}

export async function signOut() {
  await api.auth.logout.mutate().catch(() => undefined);
  await setToken(null);
}
