import { NextResponse, type NextRequest } from 'next/server';
import { TOKEN_COOKIE } from '@/lib/constants';

// Next.js 16 "proxy" (formerly middleware): cheap optimistic redirect only.
// Real authentication/authorization happens in getSession() and on the backend.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasToken = Boolean(req.cookies.get(TOKEN_COOKIE)?.value);
  if (pathname === '/login') {
    return hasToken ? NextResponse.redirect(new URL('/dashboard', req.url)) : NextResponse.next();
  }
  if (!hasToken) {
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('next', pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
