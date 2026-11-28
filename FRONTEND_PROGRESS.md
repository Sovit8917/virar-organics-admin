# FRONTEND_PROGRESS — Staff Dashboard (Frontend 2)

Stack: Next.js 16.4 (App Router, Turbopack, `proxy.ts`), React 19, TypeScript strict (+`noUncheckedIndexedAccess`), Tailwind CSS 4, Recharts 3, lucide-react.

## Phase log
- [x] **Phase 0 — Backend inspection**: schema, routes, services, validators, permissions → `API_INTEGRATION_MAP.md`.
- [x] **Phase 1 — Foundation**: config, brand tokens (forest/sand), BFF proxy, httpOnly-cookie auth, session + permission helpers, `proxy.ts` redirect.
- [x] **Phase 2 — UI kit**: Button, forms, Badge/StatusBadge, Card/StatCard, DataTable, URL-driven FilterBar + Pagination, Modal, ConfirmDialog, Toasts, empty/error/skeleton states, responsive shell (sidebar drawer + header).
- [x] **Phase 3 — Dashboards & reports**: admin overview (KPIs, 30-day revenue, lead pipeline, recent orders), sales dashboard, reports with date range.
- [x] **Phase 4 — Catalog**: products CRUD, categories CRUD, inventory + atomic stock adjustment.
- [x] **Phase 5 — Sales ops**: orders list/detail/status, payments, refunds (+retry), webhook recovery, customers.
- [x] **Phase 6 — CRM**: leads list/detail, status, follow-up, assignment, notes timeline, today's follow-ups, enquiries.
- [x] **Phase 7 — Administration**: staff, dynamic roles with permission matrix, permission catalog, account/password.
- [x] **Verification**: `tsc --noEmit` clean, `next build` passes (25 routes), smoke tests of redirect / BFF whitelist / CSRF guard / backend-down handling.
- [ ] **Not yet done**: end-to-end run against a live PostgreSQL + backend (not available in the build sandbox); automated tests.

## Security notes
JWT only in an httpOnly, SameSite=Lax cookie; BFF whitelists `admin/` and rejects cross-origin mutations; nav hiding is UX only — every action is authorized by the backend per request; customers are refused at login.
