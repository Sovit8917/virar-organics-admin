import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, ShieldX } from 'lucide-react';
import { ApiError } from '@/lib/api/errors';
import { cn } from './cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-lg bg-ink-100', className)}>
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent [animation:shimmer_1.6s_infinite] motion-reduce:hidden" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading">
      <div className="space-y-2.5">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 rounded-xl border border-ink-200 bg-white p-3 text-ink-500 shadow-xs">{icon ?? <Inbox className="h-6 w-6" />}</div>
      <p className="text-sm font-semibold text-ink-900">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, title }: { error: unknown; title?: string }) {
  const status = error instanceof ApiError ? error.status : undefined;
  const forbidden = status === 403;
  const message = error instanceof Error ? error.message : 'Something went wrong.';
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4 text-sm',
        forbidden ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-red-200 bg-red-50 text-red-800',
      )}
    >
      {forbidden ? <ShieldX className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />}
      <div>
        <p className="font-semibold">{title ?? (forbidden ? 'Permission required' : 'Could not load data')}</p>
        <p className="mt-0.5 leading-6">{message}</p>
      </div>
    </div>
  );
}
