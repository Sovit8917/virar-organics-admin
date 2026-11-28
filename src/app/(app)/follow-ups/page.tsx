import { requireAccess } from '@/lib/session';
import { ACCESS } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Lead } from '@/lib/api/types';
import { Card, PageHeader } from '@/components/ui/card';
import { Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { LeadsTable } from '@/components/features/leads-table';

export const metadata = { title: 'Today’s follow-ups' };

export default async function FollowUpsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAccess(ACCESS.followUps);
  const sp = await searchParams;
  const res = await attempt(apiList<Lead>('admin/leads/follow-ups/today', { page: sp.page, limit: 20, assignedToId: sp.assignedToId, includeClosed: sp.includeClosed }));
  return (
    <>
      <PageHeader title="Today’s follow-ups" description="Leads you need to contact today. Open leads only unless you include closed ones." />
      <Card>
        <FilterBar hideSearch filters={[
          { name: 'assignedToId', label: 'Owner', options: [{ value: user.id, label: 'Assigned to me' }] },
          { name: 'includeClosed', label: 'Closed leads', options: [{ value: 'true', label: 'Include closed' }] },
        ]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <LeadsTable leads={res.data.items} emptyTitle="You’re all caught up — nothing due today" />
            <Pagination meta={res.data.meta} basePath="/follow-ups" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
