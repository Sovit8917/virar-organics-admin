import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Category, Product } from '@/lib/api/types';
import { formatCurrency } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { ActiveBadge, StatusBadge } from '@/components/ui/badge';
import { buttonClass, LinkButton } from '@/components/ui/button';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Products' };
type SP = Promise<Record<string, string | undefined>>;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const user = await requireAccess(ACCESS.products);
  const sp = await searchParams;
  const [res, cats] = await Promise.all([
    attempt(apiList<Product>('admin/products', { page: sp.page, limit: 15, search: sp.search, categoryId: sp.categoryId, isActive: sp.isActive, lowStock: sp.lowStock, sortBy: 'createdAt', sortOrder: 'desc' })),
    attempt(apiList<Category>('admin/categories', { limit: 100 })),
  ]);
  const canCreate = has(user, 'products:create');
  const canUpdate = has(user, 'products:update');
  const canDelete = has(user, 'products:delete');

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage the catalog, pricing and visibility."
        actions={canCreate && <LinkButton href="/products/new"><Plus className="h-4 w-4" /> New product</LinkButton>}
      />
      <Card>
        <FilterBar
          searchPlaceholder="Search name, SKU…"
          filters={[
            { name: 'categoryId', label: 'Category', options: cats.ok ? cats.data.items.map((c) => ({ value: c.id, label: c.name })) : [] },
            { name: 'isActive', label: 'Visibility', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] },
            { name: 'lowStock', label: 'Stock', options: [{ value: 'true', label: 'Low stock only' }] },
          ]}
        />
        {!res.ok ? (
          <div className="p-5"><ErrorState error={res.error} /></div>
        ) : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(p) => p.id}
              empty={{ title: 'No products found', description: 'Try clearing filters or add your first product.' }}
              columns={[
                {
                  header: 'Product',
                  cell: (p) => (
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.imageUrl ? <img src={p.imageUrl} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <div className="h-10 w-10 rounded-lg bg-ink-100" />}
                      <div>
                        <p className="font-medium text-ink-900">{p.name}</p>
                        <p className="text-xs text-ink-500">{p.sku}</p>
                      </div>
                    </div>
                  ),
                },
                { header: 'Category', cell: (p) => p.category.name },
                { header: 'Price', cell: (p) => `${formatCurrency(p.price)} / ${p.unit}` },
                { header: 'Stock', cell: (p) => <div className="flex items-center gap-2"><span className="tabular-nums">{p.stock}</span><StatusBadge status={p.stockStatus} /></div> },
                { header: 'Visibility', cell: (p) => <ActiveBadge active={p.isActive} /> },
                {
                  header: 'Actions',
                  align: 'right',
                  cell: (p) => (
                    <div className="flex justify-end gap-2">
                      {canUpdate && <Link href={`/products/${p.id}`} className={buttonClass('secondary', 'sm')}><Pencil className="h-3.5 w-3.5" /> Edit</Link>}
                      {canDelete && (
                        <ConfirmAction label="Delete" title="Delete product?" description={<>“{p.name}” will be permanently removed. Products that already appear in orders cannot be deleted; deactivate them instead.</>} path={`admin/products/${p.id}`} success="Product deleted" />
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/products" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
