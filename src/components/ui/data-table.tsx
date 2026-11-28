import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Meta } from '@/lib/api/types';
import { cn } from './cn';
import { EmptyState } from './states';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  align?: 'left' | 'right';
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: { title: string; description?: string; action?: ReactNode };
}) {
  if (rows.length === 0) {
    return <EmptyState title={empty?.title ?? 'Nothing here yet'} description={empty?.description} action={empty?.action} />;
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm tabular-nums">
        <thead>
          <tr className="border-b border-ink-200 bg-ink-50/80">
            {columns.map((c) => (
              <th
                key={c.header}
                scope="col"
                className={cn(
                  'whitespace-nowrap px-5 py-3 text-[13px] font-medium text-ink-500 first:pl-6 last:pr-6',
                  c.align === 'right' ? 'text-right' : 'text-left',
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors hover:bg-ink-50/70">
              {columns.map((c) => (
                <td
                  key={c.header}
                  className={cn('px-5 py-3.5 align-middle text-ink-700 first:pl-6 last:pr-6', c.align === 'right' && 'text-right', c.className)}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Params = Record<string, string | undefined>;

export function Pagination({ meta, basePath, params }: { meta: Meta; basePath: string; params: Params }) {
  if (meta.total === 0) return null;
  const href = (page: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== 'page') sp.set(k, v);
    if (page > 1) sp.set('page', String(page));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);
  const linkCls =
    'inline-flex h-8 items-center gap-1 rounded-lg border border-ink-300 bg-white px-3 text-[13px] font-medium text-ink-700 shadow-xs transition-colors hover:bg-ink-50 hover:text-ink-900';
  const offCls = 'pointer-events-none opacity-40';
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-200 px-5 py-3.5 text-sm text-ink-500 sm:px-6">
      <p className="tabular-nums">
        Showing <span className="font-medium text-ink-900">{from}–{to}</span> of{' '}
        <span className="font-medium text-ink-900">{meta.total}</span>
      </p>
      <div className="flex items-center gap-2">
        <Link href={href(meta.page - 1)} aria-disabled={meta.page <= 1} tabIndex={meta.page <= 1 ? -1 : 0} className={cn(linkCls, meta.page <= 1 && offCls)}>
          <ChevronLeft className="h-4 w-4" /> Previous
        </Link>
        <span className="px-1 text-[13px] tabular-nums">
          Page {meta.page} of {meta.totalPages}
        </span>
        <Link href={href(meta.page + 1)} aria-disabled={meta.page >= meta.totalPages} tabIndex={meta.page >= meta.totalPages ? -1 : 0} className={cn(linkCls, meta.page >= meta.totalPages && offCls)}>
          Next <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </nav>
  );
}
