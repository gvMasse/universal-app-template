import { useSyncExternalStore } from 'react';

let token: string | null = null;
const listeners = new Set<() => void>();

export async function loadSession() {
  token = await window.desktop.readToken();
  listeners.forEach(listener => listener());
}

export function getToken() {
  return token;
}

export async function setToken(next: string | null) {
  token = next;
  await window.desktop.writeToken(next);
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useToken() {
  return useSyncExternalStore(subscribe, getToken, getToken);
}
