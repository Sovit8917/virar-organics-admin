import 'server-only';
import { cookies } from 'next/headers';
import { TOKEN_COOKIE } from '../constants';
import { ApiError } from './errors';
import type { Meta, Paged } from './types';

const BASE = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

type Query = Record<string, string | number | boolean | undefined | null>;

export const buildQuery = (query?: Query) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v === undefined || v === null || v === '') continue;
    sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
};

interface Envelope<T> {
  success: boolean;
  data: T;
  meta?: Meta;
  error?: { message: string; details?: { field: string; message: string }[] };
}

async function request<T>(
  method: string,
  path: string,
  query?: Query,
  body?: unknown,
): Promise<Envelope<T>> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/${path}${buildQuery(query)}`, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(503, 'Cannot reach the Virar Organics API. Check API_BASE_URL and that the backend is running.');
  }

  let json: Envelope<T> | null = null;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    /* non-JSON body */
  }
  if (!res.ok || !json || json.success === false) {
    throw new ApiError(res.status, json?.error?.message ?? `Request failed (${res.status})`, json?.error?.details);
  }
  return json;
}

export const apiGet = async <T>(path: string, query?: Query): Promise<T> =>
  (await request<T>('GET', path, query)).data;

export const apiList = async <T>(path: string, query?: Query): Promise<Paged<T>> => {
  const env = await request<T[]>('GET', path, query);
  return {
    items: env.data,
    meta: env.meta ?? { page: 1, limit: env.data.length, total: env.data.length, totalPages: 1 },
  };
};

/** Never throws: lets a page degrade gracefully when one widget is forbidden or fails. */
export async function attempt<T>(p: Promise<T>): Promise<{ ok: true; data: T } | { ok: false; error: ApiError }> {
  try {
    return { ok: true, data: await p };
  } catch (e) {
    return { ok: false, error: e instanceof ApiError ? e : new ApiError(500, 'Unexpected error') };
  }
}
