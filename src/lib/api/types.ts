// Types mirror the real backend responses (see API_INTEGRATION_MAP.md).

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  items: T[];
  meta: Meta;
}

export interface RoleRef {
  id: string;
  name: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  role: RoleRef;
  permissions: string[];
  createdAt: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  role: RoleRef;
}

export interface PermissionItem {
  id: string;
  key: string;
  description: string | null;
  group: string;
  isSystem: boolean;
  roleCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  userCount: number;
  permissions: { key: string; description: string | null; group: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string | null;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  unit: string;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string | null;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  categoryId: string;
  category: { id: string; name: string; slug: string; isActive: boolean };
  inStock: boolean;
  stockStatus: StockStatus;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'RAZORPAY' | 'COD';
export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'REFUND_FAILED';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ShippingAddress {
  label?: string | null;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  notes: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  razorpayRefundId: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  refundedAt: string | null;
  stockRestored: boolean;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  user: { id: string; name: string; email: string; phone: string | null };
}

export type LeadStatus = 'NEW' | 'CONTACTED' | 'CONVERTED' | 'LOST';

export interface LeadNote {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; email: string };
}

export interface Lead {
  id: string;
  enquiryId: string | null;
  name: string;
  phone: string;
  email: string;
  productId: string | null;
  productName: string;
  quantity: number;
  message: string | null;
  status: LeadStatus;
  followUpDate: string | null;
  assignedToId: string | null;
  assignedTo: { id: string; name: string; email: string } | null;
  product: { id: string; name: string; slug: string; sku: string } | null;
  noteCount: number;
  notes?: LeadNote[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalOrdersToday: number;
  revenueThisMonth: number;
  newLeadsCount: number;
  todaysFollowUpsCount: number;
  lowStockProductsCount: number;
  generatedAt: string;
}

export interface WebhookRecovery {
  recovered: number;
  stillUnreconciled: number;
  failed: number;
  [key: string]: unknown;
}
