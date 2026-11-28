'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { Lock, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field, FormError, Input, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import { cn } from '@/components/ui/cn';
import type { PermissionItem, Role } from '@/lib/api/types';

function PermissionMatrix({ all, selected, onToggle, onToggleGroup, disabled }: {
  all: PermissionItem[];
  selected: Set<string>;
  onToggle: (key: string) => void;
  onToggleGroup: (keys: string[], on: boolean) => void;
  disabled?: boolean;
}) {
  const groups = useMemo(() => {
    const m = new Map<string, PermissionItem[]>();
    for (const p of all) m.set(p.group, [...(m.get(p.group) ?? []), p]);
    return [...m.entries()];
  }, [all]);
  return (
    <div className="space-y-4">
      {groups.map(([group, perms]) => {
        const keys = perms.map((p) => p.key);
        const allOn = keys.every((k) => selected.has(k));
        return (
          <fieldset key={group} className="rounded-lg border border-ink-200">
            <legend className="sr-only">{group}</legend>
            <div className="flex items-center justify-between border-b border-ink-200 bg-ink-50 px-4 py-2">
              <p className="text-sm font-semibold capitalize">{group}</p>
              {!disabled && (
                <button type="button" onClick={() => onToggleGroup(keys, !allOn)} className="text-xs font-medium text-brand-700 hover:underline">
                  {allOn ? 'Clear all' : 'Select all'}
                </button>
              )}
            </div>
            <div className="grid gap-x-6 gap-y-2 p-4 sm:grid-cols-2">
              {perms.map((p) => (
                <label key={p.key} className={cn('flex items-start gap-2.5 text-sm', disabled ? 'opacity-70' : 'cursor-pointer')}>
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-700" checked={selected.has(p.key)} disabled={disabled} onChange={() => onToggle(p.key)} />
                  <span>
                    <span className="font-mono text-xs text-ink-800">{p.key}</span>
                    {p.description && <span className="block text-xs text-ink-500">{p.description}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

export function RoleCard({ role, all, canEdit, canManagePerms, canDelete }: {
  role: Role; all: PermissionItem[]; canEdit: boolean; canManagePerms: boolean; canDelete: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(() => new Set(role.permissions.map((p) => p.key)));
  const { run, loading, error, reset } = useAction();
  const locked = role.isSystem && role.name === 'Admin';
  const toggle = (k: string) => setSelected((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const toggleGroup = (keys: string[], on: boolean) => setSelected((s) => { const n = new Set(s); keys.forEach((k) => (on ? n.add(k) : n.delete(k))); return n; });

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ok = await run(async () => {
      if (canEdit && !locked) {
        const description = String(f.get('description') ?? '').trim();
        const name = String(f.get('name') ?? '').trim();
        await bff('PATCH', `admin/roles/${role.id}`, { ...(role.isSystem ? {} : { name }), description: description || null });
      }
      if (canManagePerms && !locked) await bff('PUT', `admin/roles/${role.id}/permissions`, { permissions: [...selected] });
      return true;
    }, { success: 'Role saved' });
    if (ok) setOpen(false);
  }

  return (
    <>
      <div className="flex flex-col rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-600" />
            <h3 className="font-semibold">{role.name}</h3>
          </div>
          <div className="flex gap-1.5">
            {role.isSystem && <Badge tone="gray">System</Badge>}
            {locked && <Badge tone="purple"><Lock className="mr-1 h-3 w-3" />Locked</Badge>}
          </div>
        </div>
        <p className="mt-2 flex-1 text-sm text-ink-600">{role.description ?? 'No description'}</p>
        <p className="mt-4 text-xs text-ink-500">{role.permissions.length} permissions · {role.userCount} {role.userCount === 1 ? 'user' : 'users'}</p>
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => { reset(); setSelected(new Set(role.permissions.map((p) => p.key))); setOpen(true); }}>
            {locked || (!canEdit && !canManagePerms) ? 'View permissions' : 'Edit role'}
          </Button>
          {canDelete && !role.isSystem && <DeleteRole role={role} />}
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={role.name} description="Changes apply on the user’s very next request." size="lg">
        <form onSubmit={save} className="space-y-5">
          <FormError message={error} />
          {locked && <p className="rounded-lg bg-ink-100 p-3 text-sm text-ink-700">The Admin role is locked by the backend and always has every permission.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><Input name="name" defaultValue={role.name} disabled={role.isSystem || !canEdit} /></Field>
            <Field label="Description"><Input name="description" defaultValue={role.description ?? ''} disabled={locked || !canEdit} maxLength={255} /></Field>
          </div>
          <PermissionMatrix all={all} selected={locked ? new Set(all.map((p) => p.key)) : selected} onToggle={toggle} onToggleGroup={toggleGroup} disabled={locked || !canManagePerms} />
          {!locked && (canEdit || canManagePerms) && (
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={loading}>Save role</Button>
            </div>
          )}
        </form>
      </Modal>
    </>
  );
}

function DeleteRole({ role }: { role: Role }) {
  // lazy import keeps this file's top-level imports focused
  const { run, loading } = useAction();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setOpen(true)}>Delete</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Delete role?" size="sm">
        <p className="text-sm text-ink-600">
          {role.userCount > 0 ? `This role is assigned to ${role.userCount} user(s). Reassign them first — the backend will refuse otherwise.` : `“${role.name}” will be permanently deleted.`}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="danger" loading={loading} onClick={async () => { const r = await run(() => bff('DELETE', `admin/roles/${role.id}`), { success: 'Role deleted' }); if (r !== undefined) setOpen(false); }}>Delete role</Button>
        </div>
      </Modal>
    </>
  );
}

export function CreateRoleButton({ all }: { all: PermissionItem[] }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const { run, loading, error, fieldErrors, reset } = useAction();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const description = String(f.get('description') ?? '').trim();
    const ok = await run(() => bff('POST', 'admin/roles', { name: String(f.get('name')).trim(), ...(description ? { description } : {}), permissions: [...selected] }), { success: 'Role created' });
    if (ok) { setOpen(false); setSelected(new Set()); }
  }
  return (
    <>
      <Button onClick={() => { reset(); setOpen(true); }}><Plus className="h-4 w-4" /> New role</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="New role" size="lg">
        <form onSubmit={onSubmit} className="space-y-5">
          <FormError message={error && Object.keys(fieldErrors).length === 0 ? error : null} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={fieldErrors.name}><Input name="name" required minLength={2} maxLength={50} /></Field>
            <Field label="Description" error={fieldErrors.description}><Input name="description" maxLength={255} /></Field>
          </div>
          <PermissionMatrix all={all} selected={selected}
            onToggle={(k) => setSelected((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; })}
            onToggleGroup={(keys, on) => setSelected((s) => { const n = new Set(s); keys.forEach((k) => (on ? n.add(k) : n.delete(k))); return n; })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Create role</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
