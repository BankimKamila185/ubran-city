import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('__Secure-next-auth-token') || request.cookies.get('next-auth-token');
  const { pathname } = request.nextUrl;

  // Paths that require authentication
  const protectedPaths = ['/', '/incidents', '/alerts', '/services'];

  // Check if accessing a protected path
  const isProtected = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + '/')
  );

  // If trying to access protected paths and no token exists, redirect to login
  if (isProtected && !token) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If logged in and trying to access login page, redirect to dashboard
  if (pathname === '/login' && token) {
    const dashboardUrl = new URL('/', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Apply proxy to all routes except Next.js assets, public images, and favicon
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};
