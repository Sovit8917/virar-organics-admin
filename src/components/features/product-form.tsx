'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Checkbox, Field, FormError, Input, Select, Textarea } from '@/components/ui/form';
import { useAction } from '@/components/ui/use-action';
import { bff } from '@/lib/api/client';
import type { Category, Product } from '@/lib/api/types';

const num = (v: FormDataEntryValue | null) => (v === null || v === '' ? undefined : Number(v));
const str = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.trim() : '');

export function ProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const router = useRouter();
  const { run, loading, error, fieldErrors } = useAction();
  const [images, setImages] = useState((product?.images ?? []).join('\n'));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nullable = (k: string) => (str(f.get(k)) === '' ? null : str(f.get(k)));
    const payload = {
      name: str(f.get('name')),
      sku: str(f.get('sku')),
      shortDescription: nullable('shortDescription'),
      description: nullable('description'),
      price: num(f.get('price')),
      compareAtPrice: num(f.get('compareAtPrice')) ?? null,
      unit: str(f.get('unit')) || 'unit',
      lowStockThreshold: num(f.get('lowStockThreshold')) ?? 5,
      imageUrl: nullable('imageUrl'),
      images: images.split('\n').map((s) => s.trim()).filter(Boolean),
      isActive: f.get('isActive') === 'on',
      isFeatured: f.get('isFeatured') === 'on',
      categoryId: str(f.get('categoryId')),
      // Stock on edit is changed through the dedicated stock endpoint (Inventory page).
      ...(product ? {} : { stock: num(f.get('stock')) ?? 0 }),
    };
    const saved = await run(
      () => (product ? bff<Product>('PATCH', `admin/products/${product.id}`, payload) : bff<Product>('POST', 'admin/products', payload)),
      { success: product ? 'Product updated' : 'Product created', refresh: false },
    );
    if (saved) {
      router.push('/products');
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 p-5">
      <FormError message={error && Object.keys(fieldErrors).length === 0 ? error : null} />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Product name" required error={fieldErrors.name}>
          <Input name="name" defaultValue={product?.name} required minLength={2} maxLength={150} />
        </Field>
        <Field label="SKU" required error={fieldErrors.sku} hint="Letters, numbers, dots, underscores, hyphens. Saved in uppercase.">
          <Input name="sku" defaultValue={product?.sku} required />
        </Field>
        <Field label="Category" required error={fieldErrors.categoryId}>
          <Select name="categoryId" defaultValue={product?.categoryId ?? ''} required>
            <option value="" disabled>Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.isActive ? '' : ' (inactive)'}</option>
            ))}
          </Select>
        </Field>
        <Field label="Unit" error={fieldErrors.unit} hint="e.g. kg, 500g pack, bottle">
          <Input name="unit" defaultValue={product?.unit ?? 'unit'} maxLength={40} />
        </Field>
        <Field label="Price (₹)" required error={fieldErrors.price}>
          <Input name="price" type="number" step="0.01" min="0.01" defaultValue={product?.price} required />
        </Field>
        <Field label="Compare-at price (₹)" error={fieldErrors.compareAtPrice} hint="Optional. Must be ≥ price.">
          <Input name="compareAtPrice" type="number" step="0.01" min="0.01" defaultValue={product?.compareAtPrice ?? ''} />
        </Field>
        {!product && (
          <Field label="Opening stock" error={fieldErrors.stock}>
            <Input name="stock" type="number" min="0" step="1" defaultValue={0} />
          </Field>
        )}
        <Field label="Low-stock threshold" error={fieldErrors.lowStockThreshold}>
          <Input name="lowStockThreshold" type="number" min="0" step="1" defaultValue={product?.lowStockThreshold ?? 5} />
        </Field>
      </div>
      <Field label="Short description" error={fieldErrors.shortDescription}>
        <Input name="shortDescription" defaultValue={product?.shortDescription ?? ''} maxLength={300} />
      </Field>
      <Field label="Description" error={fieldErrors.description}>
        <Textarea name="description" rows={5} defaultValue={product?.description ?? ''} maxLength={5000} />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Main image URL" error={fieldErrors.imageUrl} hint="Image hosting is external; paste a public URL.">
          <Input name="imageUrl" type="url" defaultValue={product?.imageUrl ?? ''} />
        </Field>
        <Field label="Gallery image URLs" error={fieldErrors.images} hint="One URL per line (max 10).">
          <Textarea rows={3} value={images} onChange={(e) => setImages(e.target.value)} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-8">
        <Checkbox name="isActive" label="Active" description="Visible in the customer store" defaultChecked={product?.isActive ?? true} />
        <Checkbox name="isFeatured" label="Featured" defaultChecked={product?.isFeatured ?? false} />
      </div>
      <div className="flex justify-end gap-2 border-t border-ink-200 pt-5">
        <Button type="button" variant="secondary" onClick={() => router.push('/products')}>Cancel</Button>
        <Button type="submit" loading={loading}>{product ? 'Save changes' : 'Create product'}</Button>
      </div>
    </form>
  );
}
