import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Role, StaffUser } from '@/lib/api/types';
import { formatDate, formatDateTime } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { ActiveBadge, Badge } from '@/components/ui/badge';
import { StaffFormButton } from '@/components/features/staff-manager';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Staff' };

export default async function StaffPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireAccess(ACCESS.staff);
  const sp = await searchParams;
  const [res, rolesRes] = await Promise.all([
    attempt(apiList<StaffUser>('admin/staff', { page: sp.page, limit: 15, search: sp.search, roleId: sp.roleId, isActive: sp.isActive })),
    attempt(apiList<Role>('admin/roles')),
  ]);
  const roles = rolesRes.ok ? rolesRes.data.items.filter((r) => r.name !== 'Customer' || has(me, 'staff:assign-role')).map((r) => ({ id: r.id, name: r.name })) : [];
  const canCreate = has(me, 'staff:create') && roles.length > 0;
  const canUpdate = has(me, 'staff:update');
  const canDelete = has(me, 'staff:delete');
  return (
    <>
      <PageHeader title="Staff" description="Team members with access to this console." actions={canCreate && <StaffFormButton roles={roles} canAssignRole={has(me, 'staff:assign-role')} />} />
      <Card>
        <FilterBar searchPlaceholder="Search name or email…" filters={[
          { name: 'roleId', label: 'Role', options: roles.map((r) => ({ value: r.id, label: r.name })) },
          { name: 'isActive', label: 'Status', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Deactivated' }] },
        ]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(u) => u.id}
              empty={{ title: 'No staff found' }}
              columns={[
                { header: 'Member', cell: (u) => <div><p className="font-medium">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-ink-500">(you)</span>}</p><p className="text-xs text-ink-500">{u.email}</p></div> },
                { header: 'Role', cell: (u) => <Badge tone={u.role.name === 'Admin' ? 'purple' : 'blue'}>{u.role.name}</Badge> },
                { header: 'Last login', cell: (u) => formatDateTime(u.lastLoginAt) },
                { header: 'Added', cell: (u) => formatDate(u.createdAt) },
                { header: 'Status', cell: (u) => <ActiveBadge active={u.isActive} /> },
                {
                  header: 'Actions',
                  align: 'right',
                  cell: (u) => (
                    <div className="flex justify-end gap-2">
                      {canUpdate && roles.length > 0 && <StaffFormButton staff={u} roles={roles} canAssignRole={has(me, 'staff:assign-role')} />}
                      {canDelete && u.isActive && u.id !== me.id && (
                        <ConfirmAction label="Deactivate" title="Deactivate this user?" description={<>{u.name} will be signed out immediately and will no longer be able to log in. Their history is kept. The last active Admin cannot be deactivated.</>} path={`admin/staff/${u.id}`} success="User deactivated" />
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/staff" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
