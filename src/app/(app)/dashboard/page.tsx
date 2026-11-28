import Link from 'next/link';
import { AlertTriangle, CalendarClock, IndianRupee, ShoppingBag, Target } from 'lucide-react';
import { requireAccess } from '@/lib/session';
import { ACCESS, has, hasAny } from '@/lib/permissions';
import { apiGet, apiList, attempt } from '@/lib/api/server';
import type { DashboardSummary, Lead, Order } from '@/lib/api/types';
import { dailySeries, fetchOrdersSince, isRevenue, leadCounts } from '@/lib/analytics';
import { formatCurrency, formatDate } from '@/lib/format';
import { Card, CardHeader, PageHeader, StatCard } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';
import { BarsChart, TrendChart } from '@/components/charts/charts';
import { buttonClass } from '@/components/ui/button';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const user = await requireAccess(ACCESS.dashboard);
  const isAdminView = has(user, 'dashboard:read');
  return isAdminView ? <AdminDashboard canLeads={hasAny(user, ['leads:read'])} canOrders={has(user, 'orders:read-all')} /> : <SalesDashboard userId={user.id} userName={user.name} />;
}

async function AdminDashboard({ canLeads, canOrders }: { canLeads: boolean; canOrders: boolean }) {
  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const [summary, ordersRes, leadsRes] = await Promise.all([
    attempt(apiGet<DashboardSummary>('admin/dashboard')),
    canOrders ? attempt(fetchOrdersSince(since)) : Promise.resolve(null),
    canLeads ? attempt(leadCounts()) : Promise.resolve(null),
  ]);

  if (!summary.ok) return <ErrorState error={summary.error} />;
  const s = summary.data;
  const today = new Date();

  return (
    <>
      <PageHeader title="Dashboard" description="Orders, revenue, stock and leads at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Orders today" value={s.totalOrdersToday} icon={<ShoppingBag className="h-5 w-5" />} />
        <StatCard label="Revenue this month" value={formatCurrency(s.revenueThisMonth)} hint="Paid, non-cancelled orders" icon={<IndianRupee className="h-5 w-5" />} />
        <StatCard label="New leads" value={s.newLeadsCount} hint={`${s.todaysFollowUpsCount} follow-ups due today`} icon={<Target className="h-5 w-5" />} tone="blue" />
        <StatCard label="Low stock products" value={s.lowStockProductsCount} hint="At or below threshold" icon={<AlertTriangle className="h-5 w-5" />} tone={s.lowStockProductsCount > 0 ? 'amber' : 'green'} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {ordersRes && (
          <Card className="xl:col-span-2">
            {ordersRes.ok ? (
              <>
                <CardHeader
                  title="Revenue, last 30 days"
                  description={`${formatCurrency(ordersRes.data.orders.filter(isRevenue).reduce((sum, o) => sum + Number(o.totalAmount), 0))} from ${ordersRes.data.orders.filter(isRevenue).length} paid orders`}
                />
                <div className="p-5 sm:p-6">
                  <TrendChart data={dailySeries(ordersRes.data.orders.filter(isRevenue), since, today, (o) => o.totalAmount)} currency />
                  {ordersRes.data.truncated && <p className="mt-3 text-[13px] text-amber-700">Showing the most recent 1,000 orders only.</p>}
                </div>
              </>
            ) : (
              <>
                <CardHeader title="Revenue, last 30 days" />
                <div className="p-5 sm:p-6">
                  <ErrorState error={ordersRes.error} />
                </div>
              </>
            )}
          </Card>
        )}
        {leadsRes && (
          <Card className={ordersRes ? '' : 'xl:col-span-3'}>
            <CardHeader title="Lead pipeline" description="All leads by status" />
            <div className="p-5 sm:p-6">
              {leadsRes.ok ? (
                <BarsChart data={Object.entries(leadsRes.data).map(([label, value]) => ({ label, value }))} name="Leads" />
              ) : (
                <ErrorState error={leadsRes.error} />
              )}
            </div>
          </Card>
        )}
      </div>
      {ordersRes?.ok && <RecentOrders orders={ordersRes.data.orders.slice(0, 6)} />}
    </>
  );
}

function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <Card className="mt-6">
      <CardHeader title="Recent orders" action={<Link href="/orders" className={buttonClass('secondary', 'sm')}>View all</Link>} />
      <DataTable
        rows={orders}
        rowKey={(o) => o.id}
        empty={{ title: 'No orders in the last 30 days' }}
        columns={[
          { header: 'Order', cell: (o) => <Link href={`/orders/${o.id}`} className="font-medium text-brand-700 hover:text-brand-800 hover:underline">{o.orderNumber}</Link> },
          { header: 'Customer', cell: (o) => o.user.name },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
          { header: 'Payment', cell: (o) => <StatusBadge status={o.paymentStatus} /> },
          { header: 'Total', align: 'right', cell: (o) => formatCurrency(o.totalAmount) },
        ]}
      />
    </Card>
  );
}

async function SalesDashboard({ userId, userName }: { userId: string; userName: string }) {
  const [counts, followUps, mine] = await Promise.all([
    attempt(leadCounts()),
    attempt(apiList<Lead>('admin/leads/follow-ups/today', { limit: 8 })),
    attempt(apiList<Lead>('admin/leads', { assignedToId: userId, limit: 6, sortBy: 'followUpDate', sortOrder: 'asc' })),
  ]);

  return (
    <>
      <PageHeader title={`Welcome, ${userName.split(' ')[0]}`} description="Your sales workspace: leads, follow-ups and enquiries." />
      {counts.ok ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="New leads" value={counts.data.NEW} icon={<Target className="h-5 w-5" />} tone="blue" />
          <StatCard label="Contacted" value={counts.data.CONTACTED} icon={<Target className="h-5 w-5" />} tone="amber" />
          <StatCard label="Converted" value={counts.data.CONVERTED} icon={<Target className="h-5 w-5" />} />
          <StatCard label="Today’s follow-ups" value={followUps.ok ? followUps.data.meta.total : '—'} icon={<CalendarClock className="h-5 w-5" />} tone="amber" />
        </div>
      ) : (
        <ErrorState error={counts.error} />
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Today’s follow-ups" action={<Link href="/follow-ups" className={buttonClass('secondary', 'sm')}>Open</Link>} />
          {followUps.ok ? <LeadMini leads={followUps.data.items} empty="No follow-ups due today. " /> : <div className="p-5"><ErrorState error={followUps.error} /></div>}
        </Card>
        <Card>
          <CardHeader title="Assigned to me" action={<Link href={`/leads?assignedToId=${userId}`} className={buttonClass('secondary', 'sm')}>Open</Link>} />
          {mine.ok ? <LeadMini leads={mine.data.items} empty="No leads are assigned to you yet." /> : <div className="p-5"><ErrorState error={mine.error} /></div>}
        </Card>
      </div>
      {counts.ok && (
        <Card className="mt-6">
          <CardHeader title="Pipeline" />
          <div className="p-5"><BarsChart data={Object.entries(counts.data).map(([label, value]) => ({ label, value }))} name="Leads" height={240} /></div>
        </Card>
      )}
    </>
  );
}

function LeadMini({ leads, empty }: { leads: Lead[]; empty: string }) {
  return (
    <DataTable
      rows={leads}
      rowKey={(l) => l.id}
      empty={{ title: empty }}
      columns={[
        { header: 'Lead', cell: (l) => <Link href={`/leads/${l.id}`} className="font-medium text-brand-700 hover:text-brand-800 hover:underline">{l.name}</Link> },
        { header: 'Product', cell: (l) => `${l.productName} × ${l.quantity}` },
        { header: 'Follow-up', cell: (l) => formatDate(l.followUpDate) },
        { header: 'Status', cell: (l) => <StatusBadge status={l.status} /> },
      ]}
    />
  );
}
