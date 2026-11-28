import { requireStaff } from '@/lib/session';
import { formatDate } from '@/lib/format';
import { Card, CardHeader, DescriptionList, PageHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChangePasswordForm } from '@/components/features/change-password-form';

export const metadata = { title: 'Account' };

export default async function AccountPage() {
  const u = await requireStaff();
  return (
    <>
      <PageHeader title="Account" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Profile" />
          <div className="space-y-5 p-5">
            <DescriptionList items={[{ label: 'Name', value: u.name }, { label: 'Email', value: u.email }, { label: 'Role', value: u.role.name }, { label: 'Member since', value: formatDate(u.createdAt) }]} />
            <div>
              <p className="text-[13px] font-medium text-ink-500">Your permissions</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{u.permissions.map((p) => <Badge key={p}><span className="font-mono">{p}</span></Badge>)}</div>
            </div>
          </div>
        </Card>
        <Card><CardHeader title="Change password" description="Other sessions are signed out when you change it." /><ChangePasswordForm /></Card>
      </div>
    </>
  );
}
