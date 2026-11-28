'use client';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Select, Input, Textarea } from '@/components/ui/form';
import { ConfirmDialog } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import { LEAD_TRANSITIONS } from '@/lib/constants';
import { dateInputToIso, humanize, toDateInput } from '@/lib/format';
import type { Lead, LeadStatus } from '@/lib/api/types';

export function LeadStatusControl({ lead }: { lead: Lead }) {
  const next = (LEAD_TRANSITIONS[lead.status] ?? []) as LeadStatus[];
  const [target, setTarget] = useState<LeadStatus | null>(null);
  const { run, loading } = useAction();
  if (next.length === 0) return <p className="text-sm text-ink-500">This lead is {humanize(lead.status).toLowerCase()} and is closed.</p>;
  const terminal = target === 'CONVERTED' || target === 'LOST';
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {next.map((s) => (
          <Button key={s} size="sm" variant={s === 'LOST' ? 'secondary' : 'primary'} onClick={() => setTarget(s)}>
            Mark {humanize(s).toLowerCase()}
          </Button>
        ))}
      </div>
      <ConfirmDialog
        open={target !== null}
        title={`Mark lead as ${target ? humanize(target).toLowerCase() : ''}?`}
        description={terminal ? 'Converted and Lost are final — the status cannot be changed afterwards.' : `Move ${lead.name} to ${target ? humanize(target) : ''}.`}
        tone={target === 'LOST' ? 'danger' : 'primary'}
        confirmLabel="Update status"
        loading={loading}
        onClose={() => setTarget(null)}
        onConfirm={async () => {
          const r = await run(() => bff('PATCH', `admin/leads/${lead.id}/status`, { status: target }), { success: 'Lead status updated' });
          if (r) setTarget(null);
        }}
      />
    </>
  );
}

export function FollowUpControl({ lead, canFollowUp }: { lead: Lead; canFollowUp: boolean }) {
  const { run, loading, error } = useAction();
  const [value, setValue] = useState(toDateInput(lead.followUpDate));
  if (!canFollowUp) return <p className="text-sm text-ink-500">You don’t have permission to manage follow-ups.</p>;
  const save = (v: string) => run(() => bff('PATCH', `admin/leads/${lead.id}/follow-up`, { followUpDate: dateInputToIso(v) }), { success: v ? 'Follow-up scheduled' : 'Follow-up cleared' });
  return (
    <div className="space-y-3">
      <Field label="Follow-up date" error={error ?? undefined}>
        <Input type="date" value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div className="flex gap-2">
        <Button size="sm" loading={loading} disabled={!value} onClick={() => save(value)}>Save date</Button>
        {lead.followUpDate && <Button size="sm" variant="secondary" disabled={loading} onClick={() => { setValue(''); void save(''); }}>Clear</Button>}
      </div>
    </div>
  );
}

export function AssigneeControl({ lead, options, canAssign }: { lead: Lead; options: { id: string; name: string }[]; canAssign: boolean }) {
  const { run, loading } = useAction();
  if (!canAssign) return <p className="text-sm">{lead.assignedTo?.name ?? 'Unassigned'}</p>;
  return (
    <Select
      aria-label="Assigned to"
      disabled={loading}
      value={lead.assignedToId ?? ''}
      onChange={(e) => run(() => bff('PATCH', `admin/leads/${lead.id}`, { assignedToId: e.target.value || null }), { success: 'Assignment updated' })}
    >
      <option value="">Unassigned</option>
      {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </Select>
  );
}

export function NoteForm({ leadId }: { leadId: string }) {
  const { run, loading, error } = useAction();
  const [text, setText] = useState('');
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const r = await run(() => bff('POST', `admin/leads/${leadId}/notes`, { content: text.trim() }), { success: 'Note added' });
    if (r) setText('');
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Field label="Add a note" error={error ?? undefined}>
        <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Call summary, pricing discussed, next steps…" />
      </Field>
      <div className="flex justify-end"><Button type="submit" size="sm" loading={loading} disabled={!text.trim()}>Add note</Button></div>
    </form>
  );
}
