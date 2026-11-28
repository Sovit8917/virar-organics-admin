import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { TOKEN_COOKIE } from '@/lib/constants';

const BASE = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

// Only staff endpoints are reachable through this proxy; it is not an open relay.
const ALLOWED_PREFIX = 'admin/';

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, error: { message } }, { status });

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const target = path.join('/');
  if (!target.startsWith(ALLOWED_PREFIX) || target.includes('..')) return fail(404, 'Not found');

  // CSRF defence in depth (cookie is also SameSite=Lax): mutations must be same-origin.
  if (req.method !== 'GET') {
    const origin = req.headers.get('origin');
    if (origin && new URL(origin).host !== req.headers.get('host')) return fail(403, 'Cross-origin request blocked');
  }

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return fail(401, 'Authentication required');

  const body = req.method === 'GET' || req.method === 'DELETE' ? undefined : await req.text();
  let upstream: Response;
  try {
    upstream = await fetch(`${BASE}/api/${target}${req.nextUrl.search}`, {
      method: req.method,
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body || undefined,
    });
  } catch {
    return fail(503, 'Cannot reach the Virar Organics API.');
  }
  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' },
  });
}

export { handle as GET, handle as POST, handle as PATCH, handle as PUT, handle as DELETE };
