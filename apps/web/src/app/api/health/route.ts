import { checkHealth } from '@app/api';
import { getDb } from '@/services/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = await checkHealth(getDb());
  return Response.json(health, {
    status: health.status === 'ok' ? 200 : 503,
    headers: { 'cache-control': 'no-store' }
  });
}
