import * as SecureStore from 'expo-secure-store';

export function getStored(key: string): string | null {
  return SecureStore.getItem(key);
}

export async function setStored(key: string, value: string | null) {
  if (value === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, value);
}
