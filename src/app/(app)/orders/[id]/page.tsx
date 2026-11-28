import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiGet, attempt } from '@/lib/api/server';
import type { Order } from '@/lib/api/types';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { Card, CardHeader, DescriptionList, PageHeader } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';
import { OrderStatusControl } from '@/components/features/order-status-control';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Order' };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess(ACCESS.orders);
  const { id } = await params;
  const res = await attempt(apiGet<Order>(`admin/orders/${id}`));
  if (!res.ok) {
    if (res.error.status === 404) notFound();
    return <ErrorState error={res.error} />;
  }
  const o = res.data;
  const a = o.shippingAddress;
  const canUpdate = has(user, 'orders:update-status');
  return (
    <>
      <Link href="/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-600 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> Orders</Link>
      <PageHeader title={o.orderNumber} description={`Placed ${formatDateTime(o.createdAt)}`} actions={<><StatusBadge status={o.status} /><StatusBadge status={o.paymentStatus} /></>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Items" />
            <DataTable
              rows={o.items}
              rowKey={(i) => i.id}
              columns={[
                { header: 'Product', cell: (i) => <div><p className="font-medium">{i.productName}</p><p className="text-xs text-ink-500">{i.sku}</p></div> },
                { header: 'Price', cell: (i) => `${formatCurrency(i.unitPrice)} / ${i.unit}` },
                { header: 'Qty', cell: (i) => i.quantity },
                { header: 'Total', align: 'right', cell: (i) => formatCurrency(i.lineTotal) },
              ]}
            />
            <div className="space-y-1 border-t border-ink-200 px-5 py-4 text-sm">
              <div className="flex justify-between text-ink-600"><span>Subtotal</span><span>{formatCurrency(o.subtotal)}</span></div>
              <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{formatCurrency(o.totalAmount)}</span></div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Shipping address" />
            <div className="p-5 text-sm leading-relaxed">
              <p className="font-medium">{a.fullName}</p>
              <p>{a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ''}</p>
              <p>{a.city}, {a.state} {a.postalCode}</p>
              <p>{a.country}</p>
              <p className="mt-1 text-ink-600">{a.phone}</p>
              {o.notes && <p className="mt-3 rounded-lg bg-ink-100 p-3 text-ink-700"><span className="font-medium">Customer note:</span> {o.notes}</p>}
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          {canUpdate && (
            <Card>
              <CardHeader title="Update status" description="Pending → Paid → Shipped → Delivered, or cancel." />
              <div className="p-5 space-y-4">
                <OrderStatusControl order={o} />
                {o.status === 'CANCELLED' && o.paymentMethod === 'RAZORPAY' && o.paymentStatus === 'REFUND_FAILED' && (
                  <ConfirmAction variant="primary" size="md" label="Retry refund" title="Retry the refund?" description="A new refund request will be sent to Razorpay. The backend checks for an existing refund first, so the customer is never refunded twice." method="POST" path={`admin/orders/${o.id}/refund`} success="Refund retried" />
                )}
              </div>
            </Card>
          )}
          <Card>
            <CardHeader title="Customer" />
            <div className="p-5">
              <DescriptionList items={[
                { label: 'Name', value: <Link href={`/customers/${o.user.id}`} className="text-brand-700 hover:underline">{o.user.name}</Link> },
                { label: 'Email', value: o.user.email },
                { label: 'Phone', value: o.user.phone },
              ]} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Payment" />
            <div className="p-5">
              <DescriptionList items={[
                { label: 'Method', value: <StatusBadge status={o.paymentMethod} /> },
                { label: 'Status', value: <StatusBadge status={o.paymentStatus} /> },
                { label: 'Paid at', value: formatDateTime(o.paidAt) },
                { label: 'Razorpay payment', value: o.razorpayPaymentId },
                { label: 'Razorpay order', value: o.razorpayOrderId },
                { label: 'Refund ID', value: o.razorpayRefundId },
                { label: 'Cancelled', value: formatDateTime(o.cancelledAt) },
                { label: 'Stock restored', value: o.status === 'CANCELLED' ? (o.stockRestored ? 'Yes' : 'No') : '—' },
              ]} />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
