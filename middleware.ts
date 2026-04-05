// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/', '/login', '/register'];
const ADMIN_PATHS = ['/admin'];
const GUARDIAN_PATHS = ['/guardian'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('aegis-session')?.value;
  const roleCooke = request.cookies.get('aegis-role')?.value;

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p);
  if (isPublic) return NextResponse.next();

  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname.startsWith('/admin') && roleCooke !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname.startsWith('/guardian') && roleCooke !== 'guardian') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
