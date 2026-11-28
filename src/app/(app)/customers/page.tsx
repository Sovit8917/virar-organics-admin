import Link from 'next/link';
import { requireAccess } from '@/lib/session';
import { ACCESS } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Role, StaffUser } from '@/lib/api/types';
import { formatDate, formatDateTime } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { ActiveBadge } from '@/components/ui/badge';

export const metadata = { title: 'Customers' };

// Customers are users with the "Customer" role, served by the staff endpoint with includeCustomers.
export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAccess(ACCESS.customers);
  const sp = await searchParams;
  const roles = await attempt(apiList<Role>('admin/roles'));
  const customerRoleId = roles.ok ? roles.data.items.find((r) => r.name === 'Customer')?.id : undefined;
  const res = await attempt(
    apiList<StaffUser>('admin/staff', { page: sp.page, limit: 15, search: sp.search, isActive: sp.isActive, ...(customerRoleId ? { roleId: customerRoleId } : { includeCustomers: true }) }),
  );
  const rows = res.ok ? (customerRoleId ? res.data.items : res.data.items.filter((u) => u.role.name === 'Customer')) : [];
  return (
    <>
      <PageHeader title="Customers" description="Registered store customers and their order history." />
      <Card>
        <FilterBar searchPlaceholder="Search name or email…" filters={[{ name: 'isActive', label: 'Status', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Deactivated' }] }]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <DataTable
              rows={rows}
              rowKey={(u) => u.id}
              empty={{ title: 'No customers found' }}
              columns={[
                { header: 'Customer', cell: (u) => <Link href={`/customers/${u.id}`} className="block"><p className="font-medium text-brand-700 hover:underline">{u.name}</p><p className="text-xs text-ink-500">{u.email}</p></Link> },
                { header: 'Phone', cell: (u) => u.phone ?? '—' },
                { header: 'Joined', cell: (u) => formatDate(u.createdAt) },
                { header: 'Last login', cell: (u) => formatDateTime(u.lastLoginAt) },
                { header: 'Status', cell: (u) => <ActiveBadge active={u.isActive} /> },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/customers" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
