import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { TOKEN_COOKIE } from './constants';
import { apiGet } from './api/server';
import { ApiError } from './api/errors';
import type { SessionUser } from './api/types';
import { hasAny, hasStaffAccess } from './permissions';

/**
 * Resolves the current user from the backend on every request (per-request cached).
 * The backend reads permissions live from the DB, so role changes apply immediately.
 */
export const getSession = cache(async (): Promise<SessionUser> => {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect('/login');
  try {
    return await apiGet<SessionUser>('auth/me');
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
      redirect('/api/auth/logout?reason=expired');
    }
    throw e;
  }
});

export async function requireStaff(): Promise<SessionUser> {
  const user = await getSession();
  if (!hasStaffAccess(user)) redirect('/api/auth/logout?reason=no-access');
  return user;
}

/** Page-level guard (UX only — the backend still enforces every permission). */
export async function requireAccess(keys: readonly string[]): Promise<SessionUser> {
  const user = await requireStaff();
  if (!hasAny(user, keys)) redirect('/forbidden');
  return user;
}
