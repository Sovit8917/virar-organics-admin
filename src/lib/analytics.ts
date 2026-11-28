import 'server-only';
import { apiList } from './api/server';
import type { Lead, LeadStatus, Order } from './api/types';
import { LEAD_STATUSES } from './constants';

const MAX_PAGES = 10; // 10 x 100 = 1,000 most recent orders per report

/**
 * The backend has no time-series endpoint, so analytics are computed from the real
 * /admin/orders list (newest first). We stop paging once we are older than `since`.
 */
export async function fetchOrdersSince(since: Date): Promise<{ orders: Order[]; truncated: boolean }> {
  const orders: Order[] = [];
  let truncated = false;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await apiList<Order>('admin/orders', { page, limit: 100, sortBy: 'createdAt', sortOrder: 'desc' });
    let reachedOlder = false;
    for (const o of res.items) {
      if (new Date(o.createdAt) < since) {
        reachedOlder = true;
        break;
      }
      orders.push(o);
    }
    if (reachedOlder || page >= res.meta.totalPages) return { orders, truncated };
    if (page === MAX_PAGES) truncated = true;
  }
  return { orders, truncated };
}

/** Same revenue rule as the backend dashboard: PAID payment on a non-cancelled order. */
export const isRevenue = (o: Order) => o.paymentStatus === 'PAID' && o.status !== 'CANCELLED';

const IST_TIMEZONE = 'Asia/Kolkata';
const DAY_MS = 86_400_000;

const istDayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const istDayKey = (d: Date) => istDayFormatter.format(d);

export const istStartOfDaysAgo = (daysAgo: number, now = new Date()) => {
  const todayStart = new Date(`${istDayKey(now)}T00:00:00.000+05:30`);
  return new Date(todayStart.getTime() - daysAgo * DAY_MS);
};

export function dailySeries(orders: Order[], from: Date, to: Date, pick: (o: Order) => number) {
  const map = new Map<string, number>();
  for (let t = from.getTime(); t <= to.getTime(); t += DAY_MS) {
    map.set(istDayKey(new Date(t)), 0);
  }
  for (const o of orders) {
    const k = istDayKey(new Date(o.createdAt));
    if (map.has(k)) map.set(k, (map.get(k) ?? 0) + pick(o));
  }
  return [...map.entries()].map(([k, value]) => {
    const [, m, d] = k.split('-');
    return { label: `${d}/${m}`, value: Math.round(value * 100) / 100 };
  });
}

export function countBy<T>(rows: T[], key: (r: T) => string) {
  const m = new Map<string, number>();
  for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
  return [...m.entries()].map(([label, value]) => ({ label, value }));
}

export function topProducts(orders: Order[], limit = 6) {
  const m = new Map<string, { name: string; revenue: number; qty: number }>();
  for (const o of orders.filter(isRevenue)) {
    for (const i of o.items) {
      const cur = m.get(i.productId) ?? { name: i.productName, revenue: 0, qty: 0 };
      cur.revenue += i.lineTotal;
      cur.qty += i.quantity;
      m.set(i.productId, cur);
    }
  }
  return [...m.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

/** Lead counts per status using the list endpoint's meta.total (limit=1). */
export async function leadCounts(): Promise<Record<LeadStatus, number>> {
  const entries = await Promise.all(
    LEAD_STATUSES.map(async (s) => [s, (await apiList<Lead>('admin/leads', { status: s, limit: 1 })).meta.total] as const),
  );
  return Object.fromEntries(entries) as Record<LeadStatus, number>;
}
