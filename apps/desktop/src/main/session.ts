import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { app, safeStorage } from 'electron';

const tokenFile = () => join(app.getPath('userData'), 'session.bin');

/** Encrypted with the OS keychain when available, as SecureStore does on mobile. */
export async function readToken(): Promise<string | null> {
  if (!existsSync(tokenFile())) return null;
  const data = await readFile(tokenFile());
  if (!safeStorage.isEncryptionAvailable()) return data.toString('utf8');
  return safeStorage.decryptString(data);
}

export async function writeToken(token: string | null): Promise<void> {
  if (token === null) return rm(tokenFile(), { force: true });
  const data = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(token)
    : Buffer.from(token, 'utf8');
  await writeFile(tokenFile(), data, { mode: 0o600 });
}
