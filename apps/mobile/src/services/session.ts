import { useSyncExternalStore } from 'react';
import { getStored, setStored } from './storage';

const TOKEN_KEY = 'app.session';

let token = getStored(TOKEN_KEY);
const listeners = new Set<() => void>();

export function getToken() {
  return token;
}

export async function setToken(next: string | null) {
  token = next;
  await setStored(TOKEN_KEY, next);
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useToken() {
  return useSyncExternalStore(subscribe, getToken, getToken);
}
