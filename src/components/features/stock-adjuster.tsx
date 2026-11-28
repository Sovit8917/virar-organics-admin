'use client';
import { useState, type FormEvent } from 'react';
import { Boxes } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FormError, Input, Select } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';

export function StockAdjuster({ productId, name, stock }: { productId: string; name: string; stock: number }) {
  const [open, setOpen] = useState(false);
  const { run, loading, error, fieldErrors, reset } = useAction();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ok = await run(
      () =>
        bff('PATCH', `admin/products/${productId}/stock`, {
          action: f.get('action'),
          quantity: Number(f.get('quantity')),
        }),
      { success: 'Stock updated' },
    );
    if (ok) setOpen(false);
  }

  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => { reset(); setOpen(true); }}>
        <Boxes className="h-4 w-4" /> Adjust
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Adjust stock" description={`${name} — currently ${stock} in stock`} size="sm">
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError message={error} />
          <Field label="Action">
            <Select name="action" defaultValue="increment">
              <option value="increment">Add stock (+)</option>
              <option value="decrement">Remove stock (−)</option>
              <option value="set">Set exact stock</option>
            </Select>
          </Field>
          <Field label="Quantity" required error={fieldErrors.quantity}>
            <Input name="quantity" type="number" min="0" step="1" required autoFocus />
          </Field>
          <p className="text-xs text-ink-500">Removal is atomic on the server and can never take stock below zero.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Update stock</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
