import { requirePermissionPage } from '@/lib/guards';
import { apiList } from '@/lib/api/server';
import type { Category } from '@/lib/api/types';
import { Card, PageHeader } from '@/components/ui/card';
import { ProductForm } from '@/components/features/product-form';

export const metadata = { title: 'New product' };

export default async function NewProductPage() {
  await requirePermissionPage('products:create');
  const cats = await apiList<Category>('admin/categories', { limit: 100 });
  return (
    <>
      <PageHeader title="New product" />
      <Card><ProductForm categories={cats.items} /></Card>
    </>
  );
}
