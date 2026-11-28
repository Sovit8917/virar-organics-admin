import { requireAccess } from '@/lib/session';
import { ACCESS } from '@/lib/permissions';
import { attempt } from '@/lib/api/server';
import { countBy, dailySeries, fetchOrdersSince, isRevenue, topProducts } from '@/lib/analytics';
import { formatCurrency, humanize } from '@/lib/format';
import { Card, CardHeader, PageHeader, StatCard } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { ErrorState } from '@/components/ui/states';
import { BarsChart, DonutChart, TrendChart } from '@/components/charts/charts';

export const metadata = { title: 'Reports' };

const RANGES = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '180', label: 'Last 180 days' },
];

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAccess(ACCESS.reports);
  const sp = await searchParams;
  const days = Number(sp.range) || 30;
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);

  const res = await attempt(fetchOrdersSince(from));
  return (
    <>
      <PageHeader title="Reports" description="Sales computed from real order data. Revenue counts paid, non-cancelled orders." />
      <div className="mb-6"><RangePicker current={String(days)} /></div>
      {!res.ok ? <ErrorState error={res.error} /> : <ReportBody orders={res.data.orders} truncated={res.data.truncated} from={from} to={to} days={days} />}
    </>
  );
}

function RangePicker({ current }: { current: string }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-ink-200 bg-white p-1 shadow-xs" role="group" aria-label="Date range">
      {RANGES.map((r) => (
        <a
          key={r.value}
          href={`/reports?range=${r.value}`}
          aria-current={current === r.value ? 'true' : undefined}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${current === r.value ? 'bg-brand-50 text-brand-800 shadow-[inset_0_0_0_1px_var(--color-brand-200)]' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'}`}
        >
          {r.label}
        </a>
      ))}
    </div>
  );
}

function ReportBody({ orders, truncated, from, to, days }: { orders: Awaited<ReturnType<typeof fetchOrdersSince>>['orders']; truncated: boolean; from: Date; to: Date; days: number }) {
  const paid = orders.filter(isRevenue);
  const revenue = paid.reduce((s, o) => s + o.totalAmount, 0);
  const cancelled = orders.filter((o) => o.status === 'CANCELLED').length;
  const byMethod = ['RAZORPAY', 'COD'].map((m) => ({ label: humanize(m), value: Math.round(paid.filter((o) => o.paymentMethod === m).reduce((s, o) => s + o.totalAmount, 0)) }));
  const tops = topProducts(orders);
  return (
    <>
      {truncated && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Only the most recent 1,000 orders are included in this range.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatCurrency(revenue)} hint={`Last ${days} days`} />
        <StatCard label="Orders placed" value={orders.length} tone="blue" />
        <StatCard label="Average order value" value={paid.length ? formatCurrency(revenue / paid.length) : '—'} hint={`${paid.length} paid orders`} />
        <StatCard label="Cancelled" value={cancelled} tone={cancelled ? 'red' : 'green'} hint={orders.length ? `${Math.round((cancelled / orders.length) * 100)}% of orders` : undefined} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader title="Daily revenue" /><div className="p-5"><TrendChart data={dailySeries(paid, from, to, (o) => o.totalAmount)} currency /></div></Card>
        <Card><CardHeader title="Orders by status" /><div className="p-5">{orders.length ? <DonutChart data={countBy(orders, (o) => humanize(o.status))} /> : <p className="py-10 text-center text-sm text-ink-500">No orders in this range.</p>}</div></Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card><CardHeader title="Daily orders" /><div className="p-5"><BarsChart data={dailySeries(orders, from, to, () => 1)} name="Orders" height={240} /></div></Card>
        <Card><CardHeader title="Revenue by payment method" /><div className="p-5"><BarsChart data={byMethod} currency name="Revenue" height={240} /></div></Card>
      </div>
      <Card className="mt-6">
        <CardHeader title="Top products by revenue" />
        <DataTable rows={tops} rowKey={(t) => t.name} empty={{ title: 'No paid orders in this range' }} columns={[
          { header: 'Product', cell: (t) => t.name }, { header: 'Units sold', cell: (t) => t.qty },
          { header: 'Revenue', align: 'right', cell: (t) => formatCurrency(t.revenue) },
        ]} />
      </Card>
    </>
  );
}
