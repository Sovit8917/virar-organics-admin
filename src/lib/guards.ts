import 'server-only';
import { requireAccess } from './session';

/** Requires one specific permission (page-level UX guard; backend is authoritative). */
export const requirePermissionPage = (key: string) => requireAccess([key]);
