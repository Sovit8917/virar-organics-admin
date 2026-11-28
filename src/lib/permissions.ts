import {
  BarChart3,
  Boxes,
  CalendarClock,
  CreditCard,
  FolderTree,
  Inbox,
  KeyRound,
  LayoutDashboard,
  type LucideIcon,
  Package,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Target,
  UserCog,
  Users,
} from 'lucide-react';
import { CUSTOMER_ONLY_PERMISSIONS } from './constants';
import type { SessionUser } from './api/types';

export const has = (user: Pick<SessionUser, 'permissions'>, key: string) =>
  user.permissions.includes(key);

/** True when the user holds at least one of the keys (empty list = no restriction). */
export const hasAny = (user: Pick<SessionUser, 'permissions'>, keys: readonly string[]) =>
  keys.length === 0 || keys.some((k) => user.permissions.includes(k));

export const hasStaffAccess = (user: Pick<SessionUser, 'permissions'>) =>
  user.permissions.some((p) => !CUSTOMER_ONLY_PERMISSIONS.has(p));

// "any of" lists copy the backend route guards exactly (admin.routes.js).
export const ACCESS = {
  dashboard: ['dashboard:read', 'leads:read', 'leads:followups'],
  adminDashboard: ['dashboard:read'],
  reports: ['orders:read-all'],
  products: ['products:create', 'products:update', 'products:delete', 'inventory:read'],
  categories: [
    'categories:create',
    'categories:update',
    'categories:delete',
    'products:create',
    'products:update',
  ],
  inventory: ['inventory:read'],
  orders: ['orders:read-all'],
  customers: ['staff:read'],
  staff: ['staff:read'],
  roles: ['roles:read'],
  permissions: ['permissions:read'],
  leads: ['leads:read'],
  followUps: ['leads:followups'],
} as const;

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  any: readonly string[];
}
export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, any: ACCESS.dashboard },
      { label: 'Reports', href: '/reports', icon: BarChart3, any: ACCESS.reports },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { label: 'Products', href: '/products', icon: Package, any: ACCESS.products },
      { label: 'Categories', href: '/categories', icon: FolderTree, any: ACCESS.categories },
      { label: 'Inventory', href: '/inventory', icon: Boxes, any: ACCESS.inventory },
    ],
  },
  {
    title: 'Sales',
    items: [
      { label: 'Orders', href: '/orders', icon: ShoppingBag, any: ACCESS.orders },
      { label: 'Payments', href: '/payments', icon: CreditCard, any: ACCESS.orders },
      { label: 'Refunds', href: '/refunds', icon: RotateCcw, any: ACCESS.orders },
      { label: 'Customers', href: '/customers', icon: Users, any: ACCESS.customers },
    ],
  },
  {
    title: 'CRM',
    items: [
      { label: 'Leads', href: '/leads', icon: Target, any: ACCESS.leads },
      { label: 'Follow-ups', href: '/follow-ups', icon: CalendarClock, any: ACCESS.followUps },
      { label: 'Enquiries', href: '/enquiries', icon: Inbox, any: ACCESS.leads },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Staff', href: '/staff', icon: UserCog, any: ACCESS.staff },
      { label: 'Roles', href: '/roles', icon: ShieldCheck, any: ACCESS.roles },
      { label: 'Permissions', href: '/permissions', icon: KeyRound, any: ACCESS.permissions },
    ],
  },
];

export const visibleNav = (user: SessionUser): NavSection[] =>
  NAV.map((s) => ({ ...s, items: s.items.filter((i) => hasAny(user, i.any)) })).filter(
    (s) => s.items.length > 0,
  );
