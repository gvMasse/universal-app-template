export function getStored(key: string): string | null {
  return window.localStorage.getItem(key);
}

export async function setStored(key: string, value: string | null) {
  if (value === null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, value);
}
