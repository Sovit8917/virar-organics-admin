export const TOKEN_COOKIE = 'vo_staff_token';

// Permissions that only make sense for the customer storefront.
// A user holding nothing outside this set has no staff access.
export const CUSTOMER_ONLY_PERMISSIONS = new Set([
  'store:access',
  'cart:own',
  'addresses:own',
  'orders:own',
]);

// Mirrors backend ALLOWED_TRANSITIONS (order.service.js / lead.service.js).
export const ORDER_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['PAID', 'SHIPPED', 'CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const LEAD_TRANSITIONS: Record<string, string[]> = {
  NEW: ['CONTACTED', 'CONVERTED', 'LOST'],
  CONTACTED: ['NEW', 'CONVERTED', 'LOST'],
  CONVERTED: [],
  LOST: [],
};

export const ORDER_STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'CONVERTED', 'LOST'] as const;
export const PAYMENT_METHODS = ['RAZORPAY', 'COD'] as const;
// The backend list validator only accepts these four values for the paymentStatus filter.
export const PAYMENT_STATUS_FILTERS = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] as const;
