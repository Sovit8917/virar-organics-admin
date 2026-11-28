import Link from 'next/link';
import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Order } from '@/lib/api/types';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { Card, PageHeader, StatCard } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Refunds' };
const REFUND_STATUSES = ['REFUND_PENDING', 'REFUNDED', 'REFUND_FAILED'];

// No dedicated refunds endpoint exists. Refunds are cancelled Razorpay orders whose
// paymentStatus is REFUND_*. The orders filter only accepts REFUNDED, so we page through
// cancelled Razorpay orders (up to 500) and filter on the server.
async function loadRefunds() {
  const all: Order[] = [];
  for (let page = 1; page <= 5; page++) {
    const r = await apiList<Order>('admin/orders', { page, limit: 100, status: 'CANCELLED', paymentMethod: 'RAZORPAY', sortBy: 'createdAt', sortOrder: 'desc' });
    all.push(...r.items);
    if (page >= r.meta.totalPages) break;
  }
  return all.filter((o) => REFUND_STATUSES.includes(o.paymentStatus));
}

export default async function RefundsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAccess(ACCESS.orders);
  const sp = await searchParams;
  const res = await attempt(loadRefunds());
  const canAct = has(user, 'orders:update-status');
  const rows = res.ok ? res.data.filter((o) => !sp.status || o.paymentStatus === sp.status) : [];
  const count = (s: string) => (res.ok ? res.data.filter((o) => o.paymentStatus === s).length : 0);
  return (
    <>
      <PageHeader title="Refunds" description="Cancelled online orders that were paid. Cancelling a paid order starts the refund automatically." />
      {res.ok && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Pending" value={count('REFUND_PENDING')} tone="amber" />
          <StatCard label="Refunded" value={count('REFUNDED')} />
          <StatCard label="Failed — needs retry" value={count('REFUND_FAILED')} tone="red" />
        </div>
      )}
      <Card>
        <FilterBar hideSearch filters={[{ name: 'status', label: 'Refund', options: [{ value: 'REFUND_PENDING', label: 'Pending' }, { value: 'REFUNDED', label: 'Refunded' }, { value: 'REFUND_FAILED', label: 'Failed' }] }]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <DataTable
            rows={rows}
            rowKey={(o) => o.id}
            empty={{ title: 'No refunds', description: 'Refunds appear here when a paid online order is cancelled.' }}
            columns={[
              { header: 'Order', cell: (o) => <Link href={`/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link> },
              { header: 'Customer', cell: (o) => o.user.name },
              { header: 'Cancelled', cell: (o) => formatDateTime(o.cancelledAt) },
              { header: 'Refund status', cell: (o) => <StatusBadge status={o.paymentStatus} /> },
              { header: 'Refund ID', cell: (o) => <span className="font-mono text-xs text-ink-600">{o.razorpayRefundId ?? '—'}</span> },
              { header: 'Amount', align: 'right', cell: (o) => formatCurrency(o.totalAmount) },
              { header: 'Actions', align: 'right', cell: (o) => canAct && o.paymentStatus === 'REFUND_FAILED' ? <ConfirmAction variant="primary" label="Retry refund" title="Retry the refund?" description="A new refund request is sent to Razorpay. The backend first checks for an existing refund so the customer is never refunded twice." method="POST" path={`admin/orders/${o.id}/refund`} success="Refund retried" /> : null },
            ]}
          />
        )}
      </Card>
    </>
  );
}
