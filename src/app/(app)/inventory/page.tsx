import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Product } from '@/lib/api/types';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/badge';
import { StockAdjuster } from '@/components/features/stock-adjuster';

export const metadata = { title: 'Inventory' };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAccess(ACCESS.inventory);
  const sp = await searchParams;
  const res = await attempt(apiList<Product>('admin/products', { page: sp.page, limit: 20, search: sp.search, lowStock: sp.lowStock, inStock: sp.inStock, sortBy: 'stock', sortOrder: 'asc' }));
  const canUpdate = has(user, 'inventory:update');
  return (
    <>
      <PageHeader title="Inventory" description="Stock levels, lowest first. Checkout decrements stock atomically so the last unit is never oversold." />
      <Card>
        <FilterBar searchPlaceholder="Search name, SKU…" filters={[
          { name: 'lowStock', label: 'Level', options: [{ value: 'true', label: 'Low stock' }] },
          { name: 'inStock', label: 'Availability', options: [{ value: 'true', label: 'In stock' }, { value: 'false', label: 'Out of stock' }] },
        ]} />
        {!res.ok ? (
          <div className="p-5"><ErrorState error={res.error} /></div>
        ) : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(p) => p.id}
              empty={{ title: 'No products match' }}
              columns={[
                { header: 'Product', cell: (p) => <div><p className="font-medium">{p.name}</p><p className="text-xs text-ink-500">{p.sku} · {p.category.name}</p></div> },
                { header: 'On hand', cell: (p) => <span className="text-base font-semibold tabular-nums">{p.stock}</span> },
                { header: 'Alert at', cell: (p) => <span className="tabular-nums">{p.lowStockThreshold}</span> },
                { header: 'Status', cell: (p) => <StatusBadge status={p.stockStatus} /> },
                { header: 'Actions', align: 'right', cell: (p) => (canUpdate ? <StockAdjuster productId={p.id} name={p.name} stock={p.stock} /> : <span className="text-xs text-ink-400">Read only</span>) },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/inventory" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
