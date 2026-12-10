import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken, SESSION_COOKIE_NAME } from './src/lib/session';

const AUTH_REQUIRED_PREFIXES = ['/report', '/track', '/map'];
const OFFICER_PREFIXES = ['/authority'];
const ADMIN_PREFIXES = ['/admin'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsAuth = AUTH_REQUIRED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  const needsOfficer = OFFICER_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsAdmin = ADMIN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (!needsAuth && !needsOfficer && !needsAdmin) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionToken(token);

  if (!user) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (needsOfficer && !['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.redirect(new URL('/auth/login?error=Staff+access+required', request.url));
  }

  if (needsAdmin && !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.redirect(new URL('/auth/login?error=Admin+access+required', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|icons/).*)']
};
