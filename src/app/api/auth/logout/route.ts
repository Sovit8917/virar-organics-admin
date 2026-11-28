import { NextResponse, type NextRequest } from 'next/server';
import { TOKEN_COOKIE } from '@/lib/constants';

function clear(res: NextResponse) {
  res.cookies.set(TOKEN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}

export async function GET(req: NextRequest) {
  const reason = req.nextUrl.searchParams.get('reason');
  const url = new URL('/login', req.url);
  if (reason) url.searchParams.set('reason', reason);
  return clear(NextResponse.redirect(url));
}

export async function POST() {
  return clear(NextResponse.json({ success: true, data: null }));
}
