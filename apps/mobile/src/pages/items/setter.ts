import { randomUUID } from 'expo-crypto';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '../../services/api';

export function useItemActions() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: trpc.item.list.queryKey() });
  const create = useMutation(trpc.item.create.mutationOptions({ onSuccess: refresh }));
  const remove = useMutation(trpc.item.remove.mutationOptions({ onSuccess: refresh }));
  return {
    add: (title: string, onDone: () => void) =>
      create.mutate({ id: randomUUID(), title }, { onSuccess: onDone }),
    remove: (id: string) => remove.mutate({ id }),
    adding: create.isPending,
    removing: remove.isPending
  };
}
