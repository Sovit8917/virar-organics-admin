'use client';
import { useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FormError, Input } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import type { PermissionItem } from '@/lib/api/types';

export function PermissionFormButton({ permission }: { permission?: PermissionItem }) {
  const [open, setOpen] = useState(false);
  const { run, loading, error, fieldErrors, reset } = useAction();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const description = String(f.get('description') ?? '').trim();
    const group = String(f.get('group') ?? '').trim();
    const ok = await run(
      () =>
        permission
          ? bff('PATCH', `admin/permissions/${permission.id}`, { description: description || null, ...(group ? { group } : {}) })
          : bff('POST', 'admin/permissions', { key: String(f.get('key')).trim(), ...(description ? { description } : {}), ...(group ? { group } : {}) }),
      { success: permission ? 'Permission updated' : 'Permission created' },
    );
    if (ok) setOpen(false);
  }
  return (
    <>
      {permission ? (
        <Button size="sm" variant="secondary" onClick={() => { reset(); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
      ) : (
        <Button onClick={() => { reset(); setOpen(true); }}><Plus className="h-4 w-4" /> New permission</Button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={permission ? 'Edit permission' : 'New permission'} size="sm">
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError message={error && Object.keys(fieldErrors).length === 0 ? error : null} />
          <Field label="Key" required error={fieldErrors.key} hint={permission ? 'Keys are immutable — routes reference them in code.' : 'Format resource:action, e.g. reports:read. New permissions are granted to Admin automatically.'}>
            <Input name="key" defaultValue={permission?.key} disabled={!!permission} required pattern="[a-z][a-z0-9\-]*:[a-z][a-z0-9\-]*" />
          </Field>
          <Field label="Description" error={fieldErrors.description}><Input name="description" defaultValue={permission?.description ?? ''} maxLength={255} /></Field>
          <Field label="Group" error={fieldErrors.group} hint="Defaults to the part before the colon."><Input name="group" defaultValue={permission?.group} maxLength={50} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>{permission ? 'Save' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
