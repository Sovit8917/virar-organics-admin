import { requireAccess } from '@/lib/session';
import { ACCESS, has } from '@/lib/permissions';
import { apiList, attempt } from '@/lib/api/server';
import type { Category } from '@/lib/api/types';
import { Card, PageHeader } from '@/components/ui/card';
import { DataTable, Pagination } from '@/components/ui/data-table';
import { FilterBar } from '@/components/ui/filter-bar';
import { ErrorState } from '@/components/ui/states';
import { ActiveBadge } from '@/components/ui/badge';
import { CategoryFormButton } from '@/components/features/category-manager';
import { ConfirmAction } from '@/components/features/confirm-action';

export const metadata = { title: 'Categories' };

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAccess(ACCESS.categories);
  const sp = await searchParams;
  const res = await attempt(apiList<Category>('admin/categories', { page: sp.page, limit: 15, search: sp.search, isActive: sp.isActive }));
  const canCreate = has(user, 'categories:create');
  const canUpdate = has(user, 'categories:update');
  const canDelete = has(user, 'categories:delete');
  return (
    <>
      <PageHeader title="Categories" description="Group products for the storefront." actions={canCreate && <CategoryFormButton />} />
      <Card>
        <FilterBar searchPlaceholder="Search categories…" filters={[{ name: 'isActive', label: 'Status', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] }]} />
        {!res.ok ? (
          <div className="p-5"><ErrorState error={res.error} /></div>
        ) : (
          <>
            <DataTable
              rows={res.data.items}
              rowKey={(c) => c.id}
              empty={{ title: 'No categories yet', description: 'Create a category before adding products.' }}
              columns={[
                { header: 'Name', cell: (c) => <div><p className="font-medium">{c.name}</p><p className="text-xs text-ink-500">/{c.slug}</p></div> },
                { header: 'Products', cell: (c) => c.productCount },
                { header: 'Sort', cell: (c) => c.sortOrder },
                { header: 'Status', cell: (c) => <ActiveBadge active={c.isActive} /> },
                {
                  header: 'Actions',
                  align: 'right',
                  cell: (c) => (
                    <div className="flex justify-end gap-2">
                      {canUpdate && <CategoryFormButton category={c} />}
                      {canDelete && <ConfirmAction label="Delete" title="Delete category?" description={<>“{c.name}” will be removed. Categories that still contain products cannot be deleted.</>} path={`admin/categories/${c.id}`} success="Category deleted" />}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination meta={res.data.meta} basePath="/categories" params={sp} />
          </>
        )}
      </Card>
    </>
  );
}
