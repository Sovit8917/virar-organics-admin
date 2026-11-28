'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import { ORDER_TRANSITIONS } from '@/lib/constants';
import { humanize } from '@/lib/format';
import type { Order, OrderStatus } from '@/lib/api/types';

export function OrderStatusControl({ order }: { order: Order }) {
  const next = (ORDER_TRANSITIONS[order.status] ?? []) as OrderStatus[];
  const [target, setTarget] = useState<OrderStatus | null>(null);
  const { run, loading } = useAction();

  if (next.length === 0) return <p className="text-sm text-ink-500">This order is {humanize(order.status).toLowerCase()} and can no longer change status.</p>;

  const cancelNote =
    order.paymentMethod === 'RAZORPAY' && order.paymentStatus === 'PAID'
      ? 'Stock will be returned and a Razorpay refund will be started automatically.'
      : 'Stock will be returned to inventory.';

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {next.map((s) => (
          <Button key={s} variant={s === 'CANCELLED' ? 'danger' : 'primary'} onClick={() => setTarget(s)}>
            {s === 'CANCELLED' ? 'Cancel order' : `Mark as ${humanize(s).toLowerCase()}`}
          </Button>
        ))}
      </div>
      <ConfirmDialog
        open={target !== null}
        title={target === 'CANCELLED' ? 'Cancel this order?' : `Mark order as ${target ? humanize(target).toLowerCase() : ''}?`}
        description={target === 'CANCELLED' ? <>{order.orderNumber} will be cancelled. {cancelNote} This cannot be undone.</> : <>{order.orderNumber} moves from {humanize(order.status)} to {target ? humanize(target) : ''}.</>}
        confirmLabel={target === 'CANCELLED' ? 'Cancel order' : 'Confirm'}
        tone={target === 'CANCELLED' ? 'danger' : 'primary'}
        loading={loading}
        onClose={() => setTarget(null)}
        onConfirm={async () => {
          const r = await run(() => bff('PATCH', `admin/orders/${order.id}/status`, { status: target }), { success: 'Order updated' });
          if (r) setTarget(null);
        }}
      />
    </>
  );
}
