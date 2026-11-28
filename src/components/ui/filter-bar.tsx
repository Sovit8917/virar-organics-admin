'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { controlClass } from './form';
import { cn } from './cn';

export interface FilterDef {
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

/** URL-driven filters: the server component re-fetches whenever the query string changes. */
export function FilterBar({
  searchPlaceholder = 'Search…',
  filters = [],
  hideSearch,
}: {
  searchPlaceholder?: string;
  filters?: FilterDef[];
  hideSearch?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(sp.get('search') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const push = (next: URLSearchParams) => {
    next.delete('page');
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  };
  const setParam = (name: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(name, value);
    else next.delete(name);
    push(next);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  const hasFilters = [...sp.keys()].some((k) => k !== 'page');

  return (
    <div className={cn('flex flex-wrap items-center gap-3 border-b border-ink-200 px-5 py-4 transition-opacity sm:px-6', pending && 'opacity-60')}>
      {!hideSearch && (
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            placeholder={searchPlaceholder}
            aria-label="Search"
            onChange={(e) => {
              setSearch(e.target.value);
              clearTimeout(timer.current);
              const v = e.target.value.trim();
              timer.current = setTimeout(() => setParam('search', v), 350);
            }}
            className={cn(controlClass, 'h-10 pl-9')}
          />
        </div>
      )}
      {filters.map((f) => (
        <select
          key={f.name}
          aria-label={f.label}
          value={sp.get(f.name) ?? ''}
          onChange={(e) => setParam(f.name, e.target.value)}
          className={cn(controlClass, 'h-10 w-auto min-w-36 pr-8')}
        >
          <option value="">{f.label}: All</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setSearch('');
            startTransition(() => router.push(pathname));
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900"
        >
          <X className="h-4 w-4" /> Clear
        </button>
      )}
    </div>
  );
}
