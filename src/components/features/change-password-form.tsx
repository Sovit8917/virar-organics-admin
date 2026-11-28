'use client';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FormError, Input } from '@/components/ui/form';
import { useToast } from '@/components/ui/toast';

export function ChangePasswordForm() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: f.get('currentPassword'), newPassword: f.get('newPassword') }),
      });
      const json = (await res.json()) as { success: boolean; error?: { message: string; details?: { message: string }[] } };
      if (!res.ok || !json.success) {
        setError(json.error?.details?.[0]?.message ?? json.error?.message ?? 'Could not change password');
        return;
      }
      toast.success('Password changed');
      form.reset();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4 p-5">
      <FormError message={error} />
      <Field label="Current password" required><Input name="currentPassword" type="password" autoComplete="current-password" required /></Field>
      <Field label="New password" required hint="At least 8 characters, with a letter and a number."><Input name="newPassword" type="password" autoComplete="new-password" required minLength={8} /></Field>
      <Button type="submit" loading={loading}>Update password</Button>
    </form>
  );
}
