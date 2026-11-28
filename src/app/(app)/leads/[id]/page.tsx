import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiGet, apiList, attempt } from '@/lib/api/server';
import type { Lead, StaffUser } from '@/lib/api/types';
import { formatDateTime } from '@/lib/format';
import { Card, CardHeader, DescriptionList, PageHeader } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';
import { AssigneeControl, FollowUpControl, LeadStatusControl, NoteForm } from '@/components/features/lead-controls';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Lead' };

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess(ACCESS.leads);
  const { id } = await params;
  const [res, staff] = await Promise.all([
    attempt(apiGet<Lead>(`admin/leads/${id}`)),
    has(user, 'staff:read') ? attempt(apiList<StaffUser>('admin/staff', { limit: 100, isActive: true })) : Promise.resolve(null),
  ]);
  if (!res.ok) {
    if (res.error.status === 404) notFound();
    return <ErrorState error={res.error} />;
  }
  const l = res.data;
  const canUpdate = has(user, 'leads:update');
  // Without staff:read the only valid assignee we know is the current user.
  const options = staff?.ok ? staff.data.items.map((u) => ({ id: u.id, name: u.name })) : [{ id: user.id, name: `${user.name} (me)` }];
  return (
    <>
      <Link href="/leads" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-600 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> Leads</Link>
      <PageHeader
        title={l.name}
        description={`Lead received ${formatDateTime(l.createdAt)}`}
        actions={<>
          <StatusBadge status={l.status} />
          {has(user, 'leads:delete') && <ConfirmAction label="Delete lead" title="Delete this lead?" description="The lead and all of its notes will be permanently deleted." path={`admin/leads/${l.id}`} success="Lead deleted" redirectTo="/leads" />}
        </>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Enquiry details" />
            <div className="space-y-5 p-5">
              <DescriptionList items={[
                { label: 'Product', value: l.product ? `${l.productName} (${l.product.sku})` : l.productName },
                { label: 'Quantity', value: l.quantity.toLocaleString('en-IN') },
                { label: 'Email', value: <a href={`mailto:${l.email}`} className="inline-flex items-center gap-1 text-brand-700 hover:underline"><Mail className="h-3.5 w-3.5" />{l.email}</a> },
                { label: 'Phone', value: <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1 text-brand-700 hover:underline"><Phone className="h-3.5 w-3.5" />{l.phone}</a> },
              ]} />
              {l.message && <div><p className="text-[13px] font-medium text-ink-500">Message</p><p className="mt-1 whitespace-pre-wrap rounded-lg bg-ink-100 p-3 text-sm text-ink-800">{l.message}</p></div>}
            </div>
          </Card>
          <Card>
            <CardHeader title="Notes & activity" description={`${l.notes?.length ?? 0} notes`} />
            <div className="space-y-5 p-5">
              {canUpdate && <NoteForm leadId={l.id} />}
              {(l.notes ?? []).length === 0 ? <p className="text-sm text-ink-500">No notes yet.</p> : (
                <ol className="space-y-4 border-l-2 border-brand-100 pl-5">
                  {(l.notes ?? []).map((n) => (
                    <li key={n.id} className="relative">
                      <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
                      <p className="whitespace-pre-wrap text-sm text-ink-900">{n.content}</p>
                      <p className="mt-1 text-xs text-ink-500">{n.author.name} · {formatDateTime(n.createdAt)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          {canUpdate && <Card><CardHeader title="Status" description="New ⇄ Contacted → Converted / Lost" /><div className="p-5"><LeadStatusControl lead={l} /></div></Card>}
          <Card><CardHeader title="Follow-up" /><div className="p-5"><FollowUpControl lead={l} canFollowUp={has(user, 'leads:followups')} /></div></Card>
          <Card><CardHeader title="Owner" /><div className="p-5"><AssigneeControl lead={l} options={options} canAssign={canUpdate} /></div></Card>
        </div>
      </div>
    </>
  );
}
