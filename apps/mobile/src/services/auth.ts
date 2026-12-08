import { api } from './api';
import { queryClient } from './query-client';
import { setToken } from './session';

export async function signIn(token: string) {
  queryClient.clear();
  await setToken(token);
}

export async function signOut() {
  await api.auth.logout.mutate().catch(() => undefined);
  await setToken(null);
  queryClient.clear();
}

/** The server deletes the account, its items and its sessions; then the phone forgets it. */
export async function deleteAccount() {
  await api.account.remove.mutate();
  await setToken(null);
  queryClient.clear();
}
