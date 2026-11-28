import { notFound } from 'next/navigation';
import { requirePermissionPage } from '@/lib/guards';
import { apiGet, apiList, attempt } from '@/lib/api/server';
import type { Category, Product } from '@/lib/api/types';
import { Card, PageHeader } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/states';
import { ProductForm } from '@/components/features/product-form';
import { StatusBadge } from '@/components/ui/badge';

export const metadata = { title: 'Edit product' };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermissionPage('products:update');
  const { id } = await params;
  const [product, cats] = await Promise.all([attempt(apiGet<Product>(`admin/products/${id}`)), apiList<Category>('admin/categories', { limit: 100 })]);
  if (!product.ok) {
    if (product.error.status === 404) notFound();
    return <ErrorState error={product.error} />;
  }
  return (
    <>
      <PageHeader title={product.data.name} description={`SKU ${product.data.sku} · ${product.data.stock} in stock`} actions={<StatusBadge status={product.data.stockStatus} />} />
      <Card><ProductForm categories={cats.items} product={product.data} /></Card>
    </>
  );
}
