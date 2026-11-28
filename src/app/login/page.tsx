import { Suspense } from 'react';
import { Boxes, Leaf, ShoppingBag, Target } from 'lucide-react';
import { LoginForm } from './login-form';

export const metadata = { title: 'Sign in' };

const POINTS = [
  { icon: ShoppingBag, title: 'Orders and payments', text: 'Track every order from checkout to delivery, including refunds.' },
  { icon: Boxes, title: 'Stock you can trust', text: 'Adjust inventory and spot low stock before it runs out.' },
  { icon: Target, title: 'Leads and follow-ups', text: 'Know who to call today and what was said last time.' },
];

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative hidden flex-col justify-between border-r border-ink-200 bg-ink-50 p-14 lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(16_24_40/0.2)]">
            <Leaf className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold tracking-tight text-ink-900">Virar Organics</span>
        </div>

        <div className="max-w-lg">
          <h1 className="text-[40px] font-semibold leading-[1.1] tracking-tight text-ink-900">Orders, stock and leads in one calm workspace.</h1>
          <p className="mt-5 text-base leading-7 text-ink-500">Built for the Virar Organics admin and sales team, so nothing sells that isn’t on the shelf and no follow-up slips.</p>
          <ul className="mt-12 space-y-6">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ink-200 bg-white text-brand-600 shadow-xs">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{title}</p>
                  <p className="mt-0.5 text-sm leading-6 text-ink-500">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[13px] text-ink-400">Staff access only.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[380px]">
          <div className="mb-10 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand-600 text-white">
              <Leaf className="h-[18px] w-[18px]" aria-hidden />
            </span>
            <span className="text-base font-semibold tracking-tight text-ink-900">Virar Organics</span>
          </div>
          <h2 className="text-[28px] font-semibold leading-9 tracking-tight text-ink-900">Sign in</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">Use your staff email and password to continue.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
