import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE } from '@app/api/constants';

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/admin/login') return NextResponse.next();
  if (request.cookies.has(ADMIN_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL('/admin/login', request.url));
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
