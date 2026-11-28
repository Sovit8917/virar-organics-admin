'use client';
import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';

/** Button + confirmation dialog + backend call. Backend enforces the permission. */
export function ConfirmAction({
  label,
  title,
  description,
  confirmLabel,
  method = 'DELETE',
  path,
  body,
  success,
  variant = 'danger',
  size = 'sm',
  redirectTo,
  icon,
}: {
  label: string;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  method?: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  path: string;
  body?: unknown;
  success: string;
  variant?: 'danger' | 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  redirectTo?: string;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { run, loading } = useAction();
  const router = useRouter();
  return (
    <>
      <Button variant={variant === 'danger' ? 'secondary' : variant} size={size} onClick={() => setOpen(true)} className={variant === 'danger' ? 'text-red-600 hover:bg-red-50' : ''}>
        {icon}
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        title={title}
        description={description}
        confirmLabel={confirmLabel ?? label}
        tone={variant === 'danger' ? 'danger' : 'primary'}
        loading={loading}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          const r = await run(() => bff(method, path, body), { success, refresh: !redirectTo });
          if (r !== undefined || !loading) {
            // run() returns undefined on failure for non-null results; DELETE may return data object.
          }
          if (r !== undefined) {
            setOpen(false);
            if (redirectTo) router.push(redirectTo);
          }
        }}
      />
    </>
  );
}
