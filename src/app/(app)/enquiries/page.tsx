import Link from 'next/link';
import { requireAccess } from '@/lib/session';
import { ACCESS } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Lead } from '@/lib/api/types';
import { LEAD_STATUSES } from '@/lib/constants';
import { formatDateTime, humanize } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';

export const metadata = { title: 'Enquiries' };

// The backend exposes no separate enquiry list: each bulk enquiry is converted to a lead
// (Lead.enquiryId) and staff read it via /admin/leads. This is the enquiry-focused view.
export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAccess(ACCESS.leads);
  const sp = await searchParams;
  const res = await attempt(apiList<Lead>('admin/leads', { page: sp.page, limit: 15, search: sp.search, status: sp.status, sortBy: 'createdAt', sortOrder: 'desc' }));
  return (
    <>
      <PageHeader title="Customer enquiries" description="Bulk-order enquiries submitted from the store, newest first." />
      <Card>
        <FilterBar searchPlaceholder="Name, email, phone or product…" filters={[{ name: 'status', label: 'Lead status', options: LEAD_STATUSES.map((s) => ({ value: s, label: humanize(s) })) }]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(l) => l.id}
              empty={{ title: 'No enquiries yet' }}
              columns={[
                { header: 'Received', cell: (l) => <span className="whitespace-nowrap">{formatDateTime(l.createdAt)}</span> },
                { header: 'Customer', cell: (l) => <div><p className="font-medium">{l.name}</p><p className="text-xs text-ink-500">{l.email} · {l.phone}</p></div> },
                { header: 'Product', cell: (l) => <div><p>{l.productName}</p><p className="text-xs text-ink-500">Qty {l.quantity.toLocaleString('en-IN')}</p></div> },
                { header: 'Message', className: 'max-w-xs', cell: (l) => <p className="line-clamp-2 text-ink-600">{l.message || '—'}</p> },
                { header: 'Status', cell: (l) => <StatusBadge status={l.status} /> },
                { header: '', align: 'right', cell: (l) => <Link href={`/leads/${l.id}`} className="text-sm font-medium text-brand-700 hover:underline">Open lead</Link> },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/enquiries" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
