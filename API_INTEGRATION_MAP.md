# API Integration Map — Virar Organics Staff Dashboard (Frontend 2)

Derived from the backend ZIP: `prisma/schema.prisma`, `src/routes/*`, `src/services/*`, `src/validators/*`, README, `PROJECT_PROGRESS.md`. **No endpoint below is invented and the backend is unchanged.**

Envelope: `{ success, data, meta? }` / `{ success:false, error:{ message, details?[{field,message}] } }`. Auth: `Authorization: Bearer <jwt>`. The JWT carries identity only; role + permissions are loaded from the DB on every request (live RBAC).

## Transport
Browser → `/api/bff/admin/*` (Next route handler, whitelist `admin/` only, same-origin check) → backend `/api/admin/*`. JWT lives in an **httpOnly cookie** (`vo_staff_token`); server components call the backend directly with the same cookie. Login / logout / change-password have dedicated Next route handlers because they set or clear the cookie. No CORS change is needed on the backend.

## Endpoints used

| Screen | Method & path | Permission (backend) |
|---|---|---|
| Login | `POST /auth/login` (rejects customers client-side: no staff permission) | public |
| Session / nav | `GET /auth/me` → `{ user, role, permissions[] }` | any user |
| Account | `POST /auth/change-password` → new token (cookie replaced) | any user |
| Dashboard (admin) | `GET /admin/dashboard` → `totalOrdersToday, revenueThisMonth, newLeadsCount, todaysFollowUpsCount, lowStockProductsCount` | `dashboard:read` |
| Dashboard (sales) | `GET /admin/leads?status=&limit=1` (counts from `meta.total`), `GET /admin/leads/follow-ups/today`, `GET /admin/leads?assignedToId=me` | `leads:read` / `leads:followups` |
| Reports / charts | `GET /admin/orders` (paged, newest first) aggregated in the server component | `orders:read-all` |
| Products | `GET/POST /admin/products`, `GET/PATCH/DELETE /admin/products/:id` | list: any of `products:create|update|delete`, `inventory:read`; write: `products:create|update|delete` |
| Inventory | `GET /admin/products?lowStock&inStock&sortBy=stock`, `PATCH /admin/products/:id/stock {action:set|increment|decrement, quantity}` | `inventory:read`, `inventory:update` |
| Categories | `GET/POST /admin/categories`, `PATCH/DELETE /admin/categories/:id` | read: any category/product write perm; write: `categories:create|update|delete` |
| Orders | `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status` | `orders:read-all`, `orders:update-status` |
| Payments | `GET /admin/orders` (payment fields), `POST /admin/payments/webhooks/recover` | `orders:read-all`, `orders:update-status` |
| Refunds | `GET /admin/orders?status=CANCELLED&paymentMethod=RAZORPAY` filtered to `REFUND_*`; `POST /admin/orders/:id/refund` (retry) | `orders:read-all`, `orders:update-status` |
| Customers | `GET /admin/staff?roleId=<Customer>`, `GET /admin/staff/:id`, `GET /admin/orders?userId=` | `staff:read`, `orders:read-all` |
| Staff | `GET/POST /admin/staff`, `PATCH/DELETE(deactivate) /admin/staff/:id`, `PUT/DELETE /admin/staff/:id/role` | `staff:read|create|update|delete|assign-role` |
| Roles | `GET/POST /admin/roles`, `GET/PATCH/DELETE /admin/roles/:id`, `PUT /admin/roles/:id/permissions` | `roles:read|create|update|delete|manage-permissions` |
| Permissions | `GET/POST /admin/permissions`, `PATCH/DELETE /admin/permissions/:id` | `permissions:read|create|update|delete` |
| Leads / Enquiries | `GET /admin/leads`, `GET/PATCH /admin/leads/:id`, `PATCH /admin/leads/:id/status`, `PATCH /admin/leads/:id/follow-up`, `GET/POST /admin/leads/:id/notes`, `DELETE /admin/leads/:id` | `leads:read|update|followups|delete` |
| Follow-ups | `GET /admin/leads/follow-ups/today?assignedToId&includeClosed` | `leads:followups` |

## Business rules mirrored in the UI (backend still enforces them)
- Order transitions: PENDING→PAID/SHIPPED/CANCELLED, PAID→SHIPPED/CANCELLED, SHIPPED→DELIVERED/CANCELLED. Cancelling restores stock once (`stockRestored`); a paid Razorpay order becomes `REFUND_PENDING` and a refund is created.
- Lead transitions: NEW↔CONTACTED, either → CONVERTED/LOST (terminal).
- Admin role is locked; system roles can't be renamed/deleted; the last active Admin can't be demoted/deactivated; deactivating or changing a password invalidates tokens.
- Stock decrement is atomic (`stock >= qty` in the WHERE clause) — never negative.
- Revenue = `paymentStatus=PAID` and `status≠CANCELLED` (same rule as `/admin/dashboard`).

## Gaps in the backend (handled honestly, nothing faked)
| Requested | Reality | What the UI does |
|---|---|---|
| Payments module | No payments list endpoint | View over `/admin/orders` payment fields + webhook recovery action |
| Refunds module | No refunds list endpoint; orders filter rejects `REFUND_PENDING`/`REFUND_FAILED` | Pages through cancelled Razorpay orders (≤500) and filters `REFUND_*` server-side |
| Customers module | No customers endpoint | `/admin/staff` with the Customer role (needs `staff:read`) |
| Enquiries module | `BulkEnquiry` has no list endpoint (each enquiry auto-creates a Lead) | Enquiry-focused view over `/admin/leads` |
| Revenue/time-series analytics | Only a 5-number summary | Aggregated from `/admin/orders` (≤1,000 newest orders per report; a notice shows if truncated) |
| Sales "assigned leads" | `leads:read` returns **all** leads; no server-side ownership scoping | "Assigned to me" filter (`assignedToId`). *Recommend* adding assignee scoping to the backend later |
| Stock `reason` | Validator accepts it but it is not stored | Not collected |
| Sales assigning leads | Needs staff list (`staff:read`), which Sales lacks | Sales can assign to themselves only; Admin sees all staff |
| Image upload | No upload endpoint | Image URLs only |
