import Link from 'next/link';
import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Order } from '@/lib/api/types';
import { PAYMENT_METHODS, PAYMENT_STATUS_FILTERS } from '@/lib/constants';
import { formatCurrency, formatDateTime, humanize } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';
import { RecoverWebhooksButton } from '@/components/features/recover-webhooks';

export const metadata = { title: 'Payments' };
const opts = (a: readonly string[]) => a.map((v) => ({ value: v, label: humanize(v) }));

// The backend has no standalone payments list; payment data lives on orders, so this view
// is the orders list focused on payment fields.
export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAccess(ACCESS.orders);
  const sp = await searchParams;
  const res = await attempt(apiList<Order>('admin/orders', { page: sp.page, limit: 15, search: sp.search, paymentMethod: sp.paymentMethod, paymentStatus: sp.paymentStatus }));
  return (
    <>
      <PageHeader
        title="Payments"
        description="Payment status for every order. Online payments are confirmed by Razorpay webhooks, even if the customer closes the browser."
        actions={has(user, 'orders:update-status') && <RecoverWebhooksButton />}
      />
      <Card>
        <FilterBar searchPlaceholder="Order no. or customer…" filters={[
          { name: 'paymentMethod', label: 'Method', options: opts(PAYMENT_METHODS) },
          { name: 'paymentStatus', label: 'Payment', options: opts(PAYMENT_STATUS_FILTERS) },
        ]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(o) => o.id}
              empty={{ title: 'No payments found' }}
              columns={[
                { header: 'Order', cell: (o) => <Link href={`/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link> },
                { header: 'Customer', cell: (o) => o.user.name },
                { header: 'Method', cell: (o) => <StatusBadge status={o.paymentMethod} /> },
                { header: 'Payment status', cell: (o) => <StatusBadge status={o.paymentStatus} /> },
                { header: 'Gateway reference', cell: (o) => <span className="font-mono text-xs text-ink-600">{o.razorpayPaymentId ?? '—'}</span> },
                { header: 'Paid at', cell: (o) => formatDateTime(o.paidAt) },
                { header: 'Amount', align: 'right', cell: (o) => <span className="font-medium tabular-nums">{formatCurrency(o.totalAmount)}</span> },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/payments" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
