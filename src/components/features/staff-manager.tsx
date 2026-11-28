'use client';
import { useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox, Field, FormError, Input, Select } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import type { RoleRef, StaffUser } from '@/lib/api/types';

export function StaffFormButton({ staff, roles, canAssignRole }: { staff?: StaffUser; roles: RoleRef[]; canAssignRole: boolean }) {
  const [open, setOpen] = useState(false);
  const { run, loading, error, fieldErrors, reset } = useAction();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const phone = String(f.get('phone') ?? '').trim();
    const password = String(f.get('password') ?? '');
    const roleId = String(f.get('roleId') ?? '');
    const ok = await run(
      async () => {
        if (!staff) {
          return bff('POST', 'admin/staff', {
            name: String(f.get('name')).trim(),
            email: String(f.get('email')).trim(),
            ...(phone ? { phone } : {}),
            password,
            roleId,
            isActive: f.get('isActive') === 'on',
          });
        }
        await bff('PATCH', `admin/staff/${staff.id}`, {
          name: String(f.get('name')).trim(),
          email: String(f.get('email')).trim(),
          phone: phone || null,
          ...(password ? { password } : {}),
          isActive: f.get('isActive') === 'on',
        });
        // Role changes use their own endpoint/permission (staff:assign-role).
        if (canAssignRole && roleId && roleId !== staff.role.id) await bff('PUT', `admin/staff/${staff.id}/role`, { roleId });
        return true;
      },
      { success: staff ? 'Staff member updated' : 'Staff member created' },
    );
    if (ok) setOpen(false);
  }

  return (
    <>
      {staff ? (
        <Button size="sm" variant="secondary" onClick={() => { reset(); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
      ) : (
        <Button onClick={() => { reset(); setOpen(true); }}><Plus className="h-4 w-4" /> New staff member</Button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={staff ? 'Edit staff member' : 'New staff member'}>
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError message={error && Object.keys(fieldErrors).length === 0 ? error : null} />
          <Field label="Full name" required error={fieldErrors.name}><Input name="name" defaultValue={staff?.name} required minLength={2} /></Field>
          <Field label="Email" required error={fieldErrors.email}><Input name="email" type="email" defaultValue={staff?.email} required /></Field>
          <Field label="Phone" error={fieldErrors.phone}><Input name="phone" defaultValue={staff?.phone ?? ''} /></Field>
          <Field label={staff ? 'New password' : 'Password'} required={!staff} error={fieldErrors.password} hint={staff ? 'Leave blank to keep the current password. Changing it signs the user out everywhere.' : 'At least 8 characters with a letter and a number.'}>
            <Input name="password" type="password" autoComplete="new-password" required={!staff} minLength={8} />
          </Field>
          <Field label="Role" required error={fieldErrors.roleId}>
            <Select name="roleId" defaultValue={staff?.role.id ?? ''} required disabled={!!staff && !canAssignRole}>
              <option value="" disabled>Select a role</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </Field>
          <Checkbox name="isActive" label="Active" description="Deactivated users are signed out and cannot log in" defaultChecked={staff?.isActive ?? true} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>{staff ? 'Save' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
