import { cookies } from 'next/headers';
import { ADMIN_COOKIE, appRouter, getAdminSession, getOpenApiDocument } from '@app/api';
import { getDb } from '@/services/db';

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value ?? null;
  const admin = await getAdminSession(getDb(), token);
  if (!admin) return new Response('Unauthorized', { status: 401 });
  return Response.json(getOpenApiDocument(appRouter), {
    headers: { 'cache-control': 'no-store' }
  });
}
