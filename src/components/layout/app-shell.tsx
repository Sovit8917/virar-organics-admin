'use client';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronsUpDown, KeyRound, Leaf, LogOut, Menu, X } from 'lucide-react';
import type { NavSection } from '@/lib/permissions';
import { initials } from '@/lib/format';
import { cn } from '@/components/ui/cn';

type NavGroup = { title: string; items: { label: string; href: string; icon: React.ReactNode }[] };
type ShellUser = { name: string; email: string; role: string };

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + '/');

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 rounded-lg outline-offset-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(16_24_40/0.2)]">
        <Leaf className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight text-ink-900">Virar Organics</span>
        <span className="block text-xs text-ink-500">Staff console</span>
      </span>
    </Link>
  );
}

function UserMenu({ user, onNavigate }: { user: ShellUser; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  };

  return (
    <div className="relative">
      {open && <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />}
      {open && (
        <div role="menu" className="absolute inset-x-0 bottom-full z-20 mb-2 rounded-xl border border-ink-200 bg-white p-1.5 shadow-pop">
          <Link
            role="menuitem"
            href="/account"
            onClick={() => {
              setOpen(false);
              onNavigate();
            }}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-900"
          >
            <KeyRound className="h-4 w-4 text-ink-400" /> Account &amp; password
          </Link>
          <div className="my-1 h-px bg-ink-100" />
          <button
            role="menuitem"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4 text-ink-400" /> Sign out
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          'relative z-20 flex w-full items-center gap-3 rounded-xl border border-ink-200 bg-white p-2.5 text-left shadow-xs transition-colors hover:bg-ink-50',
          open && 'bg-ink-50',
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[13px] font-semibold text-brand-700 ring-1 ring-inset ring-brand-200">
          {initials(user.name)}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-medium text-ink-900">{user.name}</span>
          <span className="block truncate text-xs text-ink-500">{user.role}</span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-400" aria-hidden />
      </button>
    </div>
  );
}

export function AppShell({
  nav,
  user,
  children,
}: {
  nav: NavGroup[];
  user: ShellUser;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Breadcrumb: "Section / Page" from the best-matching nav item.
  const crumb = useMemo(() => {
    let best: { section: string; label: string; len: number } | null = null;
    for (const s of nav)
      for (const i of s.items)
        if (isActive(pathname, i.href) && (!best || i.href.length > best.len)) best = { section: s.title, label: i.label, len: i.href.length };
    if (best) return best;
    if (pathname.startsWith('/account')) return { section: 'Settings', label: 'Account', len: 0 };
    return null;
  }, [nav, pathname]);

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Brand />
      </div>
      <nav className="flex-1 space-y-7 overflow-y-auto px-3 pb-6 pt-3" aria-label="Main">
        {nav.map((s) => (
          <div key={s.title}>
            <p className="px-3 pb-2 text-xs font-medium text-ink-400">{s.title}</p>
            <ul className="space-y-0.5">
              {s.items.map((i) => {
                const active = isActive(pathname, i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                        active ? 'bg-brand-50 text-brand-800' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
                      )}
                    >
                      <span className={cn('transition-colors', active ? 'text-brand-600' : 'text-ink-400 group-hover:text-ink-600')}>{i.icon}</span>
                      {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 border-t border-ink-100 p-3">
        <UserMenu user={user} onNavigate={() => setOpen(false)} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-[17rem]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17rem] border-r border-ink-200 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[19rem] max-w-[88%] border-r border-ink-200 shadow-modal">
            {sidebar}
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-lg p-2 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-ink-200 bg-white/85 px-4 backdrop-blur-md sm:px-8">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="-ml-2 rounded-lg p-2 text-ink-600 transition-colors hover:bg-ink-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        {crumb && (
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-ink-500 sm:inline">{crumb.section}</span>
            <span className="hidden text-ink-300 sm:inline" aria-hidden>
              /
            </span>
            <span className="truncate font-medium text-ink-900">{crumb.label}</span>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}

export type { NavSection };
