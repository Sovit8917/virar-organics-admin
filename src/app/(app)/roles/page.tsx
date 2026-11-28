import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiGet, attempt } from '@/lib/api/server';
import type { PermissionItem, Role } from '@/lib/api/types';
import { PageHeader } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/states';
import { CreateRoleButton, RoleCard } from '@/components/features/role-manager';

export const metadata = { title: 'Roles' };

export default async function RolesPage() {
  const me = await requireAccess(ACCESS.roles);
  const [roles, perms] = await Promise.all([
    attempt(apiGet<Role[]>('admin/roles')),
    attempt(apiGet<PermissionItem[]>('admin/permissions')),
  ]);
  if (!roles.ok) return <ErrorState error={roles.error} />;
  const all = perms.ok ? perms.data : [];
  return (
    <>
      <PageHeader title="Roles & permissions" description="Dynamic RBAC: change what each role can do without redeploying. Enforced by the API on every request."
        actions={has(me, 'roles:create') && perms.ok && <CreateRoleButton all={all} />} />
      {!perms.ok && <div className="mb-4"><ErrorState error={perms.error} title="Permission catalog unavailable" /></div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roles.data.map((r) => (
          <RoleCard key={r.id} role={r} all={all} canEdit={has(me, 'roles:update')} canManagePerms={has(me, 'roles:manage-permissions') && perms.ok} canDelete={has(me, 'roles:delete')} />
        ))}
      </div>
    </>
  );
}
