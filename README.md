# Virar Organics — Staff Dashboard (Frontend 2)

Admin + Sales Executive console for the existing Virar Organics backend (unchanged). The customer storefront is a separate app.

## Run
1. Start the backend (`npm run db:seed`, `npm run dev` → http://localhost:5000).
2. `cp .env.example .env.local` and set `API_BASE_URL` (default `http://localhost:5000`).
3. `npm install && npm run dev` → http://localhost:3001

Seeded logins (from the backend README): `admin@virarorganics.test / Admin@12345`, `sales@virarorganics.test / Sales@12345`.
Customer accounts are rejected at login.

## How access control works
- Navigation is built from `permissions[]` returned by `GET /auth/me` (read live from the DB), so granting or revoking a permission in **Roles** changes the menu on the next page load.
- Pages call `requireAccess([...])` using the same "any of" lists as the backend route guards. This is UX only — the backend `requirePermissions` is the real enforcement and its 403 messages are shown in the UI.
- Sales Executive (default role: `leads:read`, `leads:update`, `leads:followups`) sees only Dashboard, Leads, Follow-ups and Enquiries.

## Architecture
`src/lib/api/server.ts` (server components → backend) · `src/app/api/bff/[...path]` (browser mutations → backend, `admin/` only) · `src/app/api/auth/*` (cookie handling) · `src/components/ui` (kit) · `src/components/features` (client forms/actions) · server components by default, client components only for interactivity.

See `API_INTEGRATION_MAP.md` for every endpoint used and the backend gaps, and `FRONTEND_PROGRESS.md` for status.
