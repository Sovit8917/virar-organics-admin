import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiGet, attempt } from '@/lib/api/server';
import type { PermissionItem } from '@/lib/api/types';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { Badge } from '@/components/ui/badge';
import { PermissionFormButton } from '@/components/features/permission-manager';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Permissions' };

export default async function PermissionsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requireAccess(ACCESS.permissions);
  const sp = await searchParams;
  const res = await attempt(apiGet<PermissionItem[]>('admin/permissions', { group: sp.group }));
  const all = await attempt(apiGet<PermissionItem[]>('admin/permissions'));
  const groups = all.ok ? [...new Set(all.data.map((p) => p.group))] : [];
  const search = sp.search?.toLowerCase();
  const rows = res.ok ? res.data.filter((p) => !search || p.key.includes(search) || (p.description ?? '').toLowerCase().includes(search)) : [];
  return (
    <>
      <PageHeader title="Permissions" description="The permission catalog used by roles. System permissions can’t be deleted." actions={has(me, 'permissions:create') && <PermissionFormButton />} />
      <Card>
        <FilterBar searchPlaceholder="Search permissions…" filters={[{ name: 'group', label: 'Group', options: groups.map((g) => ({ value: g, label: g })) }]} />
        {!res.ok ? <div className="p-5"><ErrorState error={res.error} /></div> : (
          <DataTable
            rows={rows}
            rowKey={(p) => p.id}
            empty={{ title: 'No permissions match' }}
            columns={[
              { header: 'Key', cell: (p) => <span className="font-mono text-xs">{p.key}</span> },
              { header: 'Description', cell: (p) => p.description ?? '—' },
              { header: 'Group', cell: (p) => <Badge>{p.group}</Badge> },
              { header: 'Roles', cell: (p) => p.roleCount },
              { header: 'Type', cell: (p) => (p.isSystem ? <Badge tone="purple">System</Badge> : <Badge tone="green">Custom</Badge>) },
              {
                header: 'Actions', align: 'right',
                cell: (p) => (
                  <div className="flex justify-end gap-2">
                    {has(me, 'permissions:update') && <PermissionFormButton permission={p} />}
                    {has(me, 'permissions:delete') && !p.isSystem && <ConfirmAction label="Delete" title="Delete permission?" description={<><span className="font-mono">{p.key}</span> will be removed from all {p.roleCount} role(s) that hold it.</>} path={`admin/permissions/${p.id}`} success="Permission deleted" />}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>
    </>
  );
}
