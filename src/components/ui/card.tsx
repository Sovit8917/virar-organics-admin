import type { ReactNode } from 'react';
import { cn } from './cn';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('rounded-xl border border-ink-200 bg-white shadow-card', className)}>{children}</section>;
}

export function CardHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-200 px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold leading-8 tracking-tight text-ink-900">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const STAT_TONES = {
  green: 'bg-brand-50 text-brand-600 ring-brand-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  blue: 'bg-sky-50 text-sky-600 ring-sky-100',
  red: 'bg-red-50 text-red-600 ring-red-100',
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'green',
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: 'green' | 'amber' | 'blue' | 'red';
}) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-500">{label}</p>
        {icon && <div className={cn('rounded-lg p-2 ring-1 ring-inset [&>svg]:h-[18px] [&>svg]:w-[18px]', STAT_TONES[tone])}>{icon}</div>}
      </div>
      <p className="mt-3 truncate text-[30px] font-semibold leading-9 tracking-tight text-ink-900 tabular-nums">{value}</p>
      {hint && <p className="mt-1.5 text-[13px] text-ink-500">{hint}</p>}
    </Card>
  );
}

export function DescriptionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="text-[13px] font-medium text-ink-500">{i.label}</dt>
          <dd className="mt-1 text-sm text-ink-900">{i.value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
