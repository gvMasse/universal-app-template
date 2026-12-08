import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

const TOKEN_KEY = 'app.session';

let token: string | null = null;
const listeners = new Set<() => void>();

export async function loadSession() {
  token = await SecureStore.getItemAsync(TOKEN_KEY);
  listeners.forEach(listener => listener());
}

export function getToken() {
  return token;
}

export async function setToken(next: string | null) {
  token = next;
  if (next) await SecureStore.setItemAsync(TOKEN_KEY, next);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useToken() {
  return useSyncExternalStore(subscribe, getToken, getToken);
}
