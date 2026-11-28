// Reads `exp` from a JWT payload only to size the cookie lifetime. Not used for trust.
export function tokenMaxAge(token: string): number {
  try {
    const part = token.split('.')[1];
    if (!part) return 60 * 60 * 24;
    const payload = JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as { exp?: number };
    if (payload.exp) return Math.max(60, payload.exp - Math.floor(Date.now() / 1000));
  } catch {
    /* fall through */
  }
  return 60 * 60 * 24;
}
