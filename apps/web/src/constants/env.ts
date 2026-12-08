import { readMailSettings } from '@app/api';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing, copy config/.env.example to config/.env`);
  return value;
}

export const env = {
  get databaseUrl() {
    return required('DATABASE_URL');
  },
  get mail() {
    return readMailSettings(process.env);
  }
};
