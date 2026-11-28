'use client';
import { useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox, Field, FormError, Input, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import type { Category } from '@/lib/api/types';

export function CategoryFormButton({ category }: { category?: Category }) {
  const [open, setOpen] = useState(false);
  const { run, loading, error, fieldErrors, reset } = useAction();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const opt = (k: string) => {
      const v = String(f.get(k) ?? '').trim();
      return v === '' ? null : v;
    };
    const slug = String(f.get('slug') ?? '').trim();
    const payload = {
      name: String(f.get('name') ?? '').trim(),
      ...(slug ? { slug } : {}),
      description: opt('description'),
      imageUrl: opt('imageUrl'),
      sortOrder: Number(f.get('sortOrder') || 0),
      isActive: f.get('isActive') === 'on',
    };
    const ok = await run(
      () => (category ? bff('PATCH', `admin/categories/${category.id}`, payload) : bff('POST', 'admin/categories', payload)),
      { success: category ? 'Category updated' : 'Category created' },
    );
    if (ok) setOpen(false);
  }

  return (
    <>
      {category ? (
        <Button size="sm" variant="secondary" onClick={() => { reset(); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
      ) : (
        <Button onClick={() => { reset(); setOpen(true); }}><Plus className="h-4 w-4" /> New category</Button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={category ? 'Edit category' : 'New category'}>
        <form onSubmit={onSubmit} className="space-y-4">
          <FormError message={error && Object.keys(fieldErrors).length === 0 ? error : null} />
          <Field label="Name" required error={fieldErrors.name}><Input name="name" defaultValue={category?.name} required minLength={2} maxLength={100} /></Field>
          <Field label="Slug" error={fieldErrors.slug} hint="Leave blank to generate from the name."><Input name="slug" defaultValue={category?.slug} /></Field>
          <Field label="Description" error={fieldErrors.description}><Textarea name="description" rows={3} defaultValue={category?.description ?? ''} maxLength={500} /></Field>
          <Field label="Image URL" error={fieldErrors.imageUrl}><Input name="imageUrl" type="url" defaultValue={category?.imageUrl ?? ''} /></Field>
          <Field label="Sort order" error={fieldErrors.sortOrder}><Input name="sortOrder" type="number" min="0" defaultValue={category?.sortOrder ?? 0} /></Field>
          <Checkbox name="isActive" label="Active" description="Inactive categories and their products are hidden from the store" defaultChecked={category?.isActive ?? true} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>{category ? 'Save' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
