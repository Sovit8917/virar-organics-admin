import Link from 'next/link';
import { requireAccess } from '@/lib/session';
import { ACCESS } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Lead, StaffUser } from '@/lib/api/types';
import { LEAD_STATUSES } from '@/lib/constants';
import { humanize } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { LeadsTable } from '@/components/features/leads-table';

export const metadata = { title: 'Leads' };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAccess(ACCESS.leads);
  const sp = await searchParams;
  const [res, staff] = await Promise.all([
    attempt(apiList<Lead>('admin/leads', { page: sp.page, limit: 15, search: sp.search, status: sp.status, assignedToId: sp.assignedToId, hasFollowUp: sp.hasFollowUp, sortBy: 'createdAt', sortOrder: 'desc' })),
    attempt(apiList<StaffUser>('admin/staff', { limit: 100, isActive: true })), // needs staff:read; sales may not have it
  ]);
  const assignees = staff.ok ? staff.data.items.filter((u) => u.id !== user.id).map((u) => ({ value: u.id, label: u.name })) : [];
  return (
    <>
      <PageHeader title="Leads" description="Every bulk enquiry becomes a lead automatically. Track it from New to Converted or Lost." />
      <Card>
        <FilterBar searchPlaceholder="Name, email, phone or product…" filters={[
          { name: 'status', label: 'Status', options: LEAD_STATUSES.map((s) => ({ value: s, label: humanize(s) })) },
          { name: 'assignedToId', label: 'Owner', options: [{ value: user.id, label: 'Assigned to me' }, ...assignees] },
          { name: 'hasFollowUp', label: 'Follow-up', options: [{ value: 'true', label: 'Scheduled' }, { value: 'false', label: 'Not scheduled' }] },
        ]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <LeadsTable leads={res.data.items} />
            <Pagination meta={res.data.meta} basePath="/leads" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
