import { useSyncExternalStore } from 'react';
import { getToasts, subscribeToasts } from '../services/toast';

export function useToasts() {
  return useSyncExternalStore(subscribeToasts, getToasts, getToasts);
}
