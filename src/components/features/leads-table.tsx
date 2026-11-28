import Link from 'next/link';
import type { Lead } from '@/lib/api/types';
import { formatDate, isOverdue } from '@/lib/format';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/badge';

export function LeadsTable({ leads, emptyTitle = 'No leads found' }: { leads: Lead[]; emptyTitle?: string }) {
  return (
    <DataTable
      rows={leads}
      rowKey={(l) => l.id}
      empty={{ title: emptyTitle, description: 'New bulk enquiries from the store will appear here.' }}
      columns={[
        { header: 'Lead', cell: (l) => <Link href={`/leads/${l.id}`} className="block"><p className="font-medium text-brand-700 hover:underline">{l.name}</p><p className="text-xs text-ink-500">{l.phone}</p></Link> },
        { header: 'Interested in', cell: (l) => <div><p>{l.productName}</p><p className="text-xs text-ink-500">Qty {l.quantity}</p></div> },
        { header: 'Status', cell: (l) => <StatusBadge status={l.status} /> },
        { header: 'Follow-up', cell: (l) => l.followUpDate ? <span className={isOverdue(l.followUpDate) && (l.status === 'NEW' || l.status === 'CONTACTED') ? 'font-medium text-red-600' : ''}>{formatDate(l.followUpDate)}</span> : <span className="text-ink-400">—</span> },
        { header: 'Owner', cell: (l) => l.assignedTo?.name ?? <span className="text-ink-400">Unassigned</span> },
        { header: 'Notes', cell: (l) => l.noteCount },
        { header: 'Received', cell: (l) => formatDate(l.createdAt) },
      ]}
    />
  );
}
