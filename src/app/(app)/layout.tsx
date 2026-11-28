import type { ReactNode } from 'react';
import { createElement } from 'react';
import { requireStaff } from '@/lib/session';
import { visibleNav } from '@/lib/permissions';
import { AppShell } from '@/components/layout/app-shell';
import { ToastProvider } from '@/components/ui/toast';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireStaff();
  // Unauthorized navigation items are removed here; the backend still enforces every call.
  const nav = visibleNav(user).map((s) => ({
    title: s.title,
    items: s.items.map((i) => ({
      label: i.label,
      href: i.href,
      icon: createElement(i.icon, { className: 'h-[18px] w-[18px] shrink-0', 'aria-hidden': true }),
    })),
  }));
  return (
    <ToastProvider>
      <AppShell nav={nav} user={{ name: user.name, email: user.email, role: user.role.name }}>
        {children}
      </AppShell>
    </ToastProvider>
  );
}
