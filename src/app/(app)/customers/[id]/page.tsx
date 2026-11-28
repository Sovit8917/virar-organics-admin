import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiGet, apiList, attempt } from '@/lib/api/server';
import type { Order, StaffUser } from '@/lib/api/types';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';
import { Card, CardHeader, DescriptionList, PageHeader, StatCard } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { ErrorState } from '@/components/ui/states';
import { ActiveBadge, StatusBadge } from '@/components/ui/badge';

export const metadata = { title: 'Customer' };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess(ACCESS.customers);
  const { id } = await params;
  const [c, orders] = await Promise.all([
    attempt(apiGet<StaffUser>(`admin/staff/${id}`)),
    has(user, 'orders:read-all') ? attempt(apiList<Order>('admin/orders', { userId: id, limit: 50 })) : Promise.resolve(null),
  ]);
  if (!c.ok) {
    if (c.error.status === 404) notFound();
    return <ErrorState error={c.error} />;
  }
  const spent = orders?.ok ? orders.data.items.filter((o) => o.paymentStatus === 'PAID' && o.status !== 'CANCELLED').reduce((s, o) => s + o.totalAmount, 0) : 0;
  return (
    <>
      <Link href="/customers" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-600 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> Customers</Link>
      <PageHeader title={c.data.name} actions={<ActiveBadge active={c.data.isActive} />} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Profile" />
          <div className="p-5"><DescriptionList items={[
            { label: 'Email', value: c.data.email }, { label: 'Phone', value: c.data.phone },
            { label: 'Role', value: c.data.role.name }, { label: 'Joined', value: formatDate(c.data.createdAt) },
            { label: 'Last login', value: formatDateTime(c.data.lastLoginAt) },
          ]} /></div>
        </Card>
        <div className="space-y-6 lg:col-span-2">
          {orders?.ok && (
            <div className="grid gap-4 sm:grid-cols-2">
              <StatCard label="Orders" value={orders.data.meta.total} />
              <StatCard label="Paid value (latest 50)" value={formatCurrency(spent)} />
            </div>
          )}
          <Card>
            <CardHeader title="Order history" />
            {!orders ? <p className="p-5 text-sm text-ink-500">You don’t have permission to view orders.</p> : !orders.ok ? <div className="p-5"><ErrorState error={orders.error} /></div> : (
              <DataTable rows={orders.data.items} rowKey={(o) => o.id} empty={{ title: 'No orders yet' }} columns={[
                { header: 'Order', cell: (o) => <Link href={`/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link> },
                { header: 'Date', cell: (o) => formatDate(o.createdAt) },
                { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
                { header: 'Total', align: 'right', cell: (o) => formatCurrency(o.totalAmount) },
              ]} />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
