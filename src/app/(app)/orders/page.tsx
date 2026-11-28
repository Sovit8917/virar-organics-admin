import Link from 'next/link';
import { requireAccess } from '@/lib/session';
import { ACCESS } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Order } from '@/lib/api/types';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUS_FILTERS } from '@/lib/constants';
import { formatCurrency, formatDateTime, humanize } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';

export const metadata = { title: 'Orders' };
const opts = (a: readonly string[]) => a.map((v) => ({ value: v, label: humanize(v) }));

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAccess(ACCESS.orders);
  const sp = await searchParams;
  const res = await attempt(apiList<Order>('admin/orders', { page: sp.page, limit: 15, search: sp.search, status: sp.status, paymentMethod: sp.paymentMethod, paymentStatus: sp.paymentStatus }));
  return (
    <>
      <PageHeader title="Orders" description="All customer orders. Open an order to update its status." />
      <Card>
        <FilterBar searchPlaceholder="Order no., customer name or email…" filters={[
          { name: 'status', label: 'Status', options: opts(ORDER_STATUSES) },
          { name: 'paymentMethod', label: 'Method', options: opts(PAYMENT_METHODS) },
          { name: 'paymentStatus', label: 'Payment', options: opts(PAYMENT_STATUS_FILTERS) },
        ]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(o) => o.id}
              empty={{ title: 'No orders found' }}
              columns={[
                { header: 'Order', cell: (o) => <Link href={`/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link> },
                { header: 'Customer', cell: (o) => <div><p>{o.user.name}</p><p className="text-xs text-ink-500">{o.user.email}</p></div> },
                { header: 'Placed', cell: (o) => formatDateTime(o.createdAt) },
                { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
                { header: 'Payment', cell: (o) => <div className="flex flex-col items-start gap-1"><StatusBadge status={o.paymentMethod} /><StatusBadge status={o.paymentStatus} /></div> },
                { header: 'Total', align: 'right', cell: (o) => <span className="font-medium tabular-nums">{formatCurrency(o.totalAmount)}</span> },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/orders" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
