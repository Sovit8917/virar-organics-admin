import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { TOKEN_COOKIE } from '@/lib/constants';
import { tokenMaxAge } from '@/lib/jwt';

const BASE = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

// Changing the password bumps tokenVersion on the backend, so the response carries a new
// token that must replace the old cookie or the user would be logged out immediately.
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== req.headers.get('host')) {
    return NextResponse.json({ success: false, error: { message: 'Cross-origin request blocked' } }, { status: 403 });
  }
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return NextResponse.json({ success: false, error: { message: 'Authentication required' } }, { status: 401 });

  const res = await fetch(`${BASE}/api/auth/change-password`, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: await req.text(),
  }).catch(() => null);
  if (!res) return NextResponse.json({ success: false, error: { message: 'Cannot reach the API.' } }, { status: 503 });

  const json = (await res.json().catch(() => null)) as {
    success: boolean;
    data?: { token: string };
    error?: { message: string; details?: unknown };
  } | null;
  if (!res.ok || !json?.success || !json.data) {
    return NextResponse.json(json ?? { success: false, error: { message: 'Request failed' } }, { status: res.status });
  }
  const out = NextResponse.json({ success: true, data: null });
  out.cookies.set(TOKEN_COOKIE, json.data.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: tokenMaxAge(json.data.token),
  });
  return out;
}
