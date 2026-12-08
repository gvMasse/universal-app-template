export function getTestDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing, copy config/.env.example to config/.env');
  const parsed = new URL(url);
  parsed.pathname = '/app_test';
  return parsed.toString();
}
