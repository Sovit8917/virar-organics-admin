'use client';
import { ApiError } from './errors';

interface Envelope<T> {
  success: boolean;
  data: T;
  error?: { message: string; details?: { field: string; message: string }[] };
}

/** Browser -> Next.js BFF (/api/bff/*) -> backend. The JWT stays in an httpOnly cookie. */
export async function bff<T = unknown>(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/bff/${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Network error. Please check your connection and try again.');
  }
  let json: Envelope<T> | null = null;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    /* ignore */
  }
  if (res.status === 401) {
    window.location.href = '/api/auth/logout?reason=expired';
    throw new ApiError(401, 'Session expired');
  }
  if (!res.ok || !json || json.success === false) {
    throw new ApiError(res.status, json?.error?.message ?? `Request failed (${res.status})`, json?.error?.details);
  }
  return json.data;
}
