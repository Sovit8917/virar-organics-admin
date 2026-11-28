import { NextResponse, type NextRequest } from 'next/server';
import { TOKEN_COOKIE } from '@/lib/constants';
import { tokenMaxAge } from '@/lib/jwt';
import { hasStaffAccess } from '@/lib/permissions';
import type { SessionUser } from '@/lib/api/types';

const BASE = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { email?: string; password?: string } | null;
  if (!body?.email || !body.password) {
    return NextResponse.json({ success: false, error: { message: 'Email and password are required' } }, { status: 422 });
  }
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: body.email, password: body.password }),
    });
  } catch {
    return NextResponse.json({ success: false, error: { message: 'Cannot reach the Virar Organics API.' } }, { status: 503 });
  }
  const json = (await res.json().catch(() => null)) as {
    success: boolean;
    data?: { token: string; user: SessionUser };
    error?: { message: string };
  } | null;
  if (!res.ok || !json?.success || !json.data) {
    return NextResponse.json(
      { success: false, error: { message: json?.error?.message ?? 'Login failed' } },
      { status: res.status || 500 },
    );
  }
  // Customers share the same login endpoint; they must not enter the staff dashboard.
  if (!hasStaffAccess(json.data.user)) {
    return NextResponse.json(
      { success: false, error: { message: 'This account does not have staff access.' } },
      { status: 403 },
    );
  }
  const out = NextResponse.json({ success: true, data: { name: json.data.user.name } });
  out.cookies.set(TOKEN_COOKIE, json.data.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: tokenMaxAge(json.data.token),
  });
  return out;
}
