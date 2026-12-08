export function readDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing, copy config/.env.example to config/.env');
  return url;
}
