import { cn } from './cn';
import { humanize } from '@/lib/format';

type Tone = 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'purple';
const tones: Record<Tone, { pill: string; dot: string }> = {
  green: { pill: 'bg-brand-50 text-brand-700 ring-brand-200', dot: 'bg-brand-500' },
  amber: { pill: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  red: { pill: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
  blue: { pill: 'bg-sky-50 text-sky-700 ring-sky-200', dot: 'bg-sky-500' },
  gray: { pill: 'bg-ink-50 text-ink-600 ring-ink-200', dot: 'bg-ink-400' },
  purple: { pill: 'bg-violet-50 text-violet-700 ring-violet-200', dot: 'bg-violet-500' },
};

export function Badge({ tone = 'gray', children }: { tone?: Tone; children: React.ReactNode }) {
  const t = tones[tone];
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', t.pill)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', t.dot)} aria-hidden />
      {children}
    </span>
  );
}

const STATUS_TONES: Record<string, Tone> = {
  // order
  PENDING: 'amber',
  PAID: 'green',
  SHIPPED: 'blue',
  DELIVERED: 'green',
  CANCELLED: 'red',
  // payment
  FAILED: 'red',
  REFUND_PENDING: 'amber',
  REFUNDED: 'purple',
  REFUND_FAILED: 'red',
  // lead
  NEW: 'blue',
  CONTACTED: 'amber',
  CONVERTED: 'green',
  LOST: 'gray',
  // stock
  IN_STOCK: 'green',
  LOW_STOCK: 'amber',
  OUT_OF_STOCK: 'red',
  // method
  RAZORPAY: 'blue',
  COD: 'gray',
};

export function StatusBadge({ status }: { status: string }) {
  const label = status === 'COD' ? 'Cash on delivery' : status === 'RAZORPAY' ? 'Razorpay' : humanize(status);
  return <Badge tone={STATUS_TONES[status] ?? 'gray'}>{label}</Badge>;
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <Badge tone={active ? 'green' : 'gray'}>{active ? 'Active' : 'Inactive'}</Badge>;
}
