import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '../../services/api';

export function useItems(enabled: boolean) {
  const trpc = useTRPC();
  return useQuery(trpc.item.list.queryOptions(undefined, { enabled }));
}
