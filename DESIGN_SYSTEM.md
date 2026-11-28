# Staff Console design system

A light, quiet interface: white surfaces on a cool grey canvas, one confident green used only for actions and the current location.

## Tokens (`src/app/globals.css`)
- `brand-*`: deep emerald. `brand-600` is the primary action, `brand-50` the active nav background.
- `ink-*`: cool neutral scale. `ink-900` text, `ink-500` secondary text, `ink-200` borders, `ink-50` canvas.
- Shadows: `shadow-xs` (controls), `shadow-card` (cards), `shadow-pop` (menus, toasts), `shadow-modal`.
- Fonts: Geist (UI) and Geist Mono, loaded with `next/font` in `src/app/layout.tsx`.

## Rules
- Cards are white, 1px `ink-200` border, `rounded-xl`. Page background is `ink-50`.
- Sidebar is white with a hairline border; the active item uses `brand-50` / `brand-800`.
- Labels use sentence case. No all-caps eyebrows.
- Numbers in tables and stat cards use `tabular-nums`.
- Status uses `Badge` / `StatusBadge` (dot + label), never colour alone.
- Motion only answers an action (dialog open, toast). Reduced motion is respected.

## Components
`src/components/ui/*` keep their original props, so every page picked up the new look without changes. The shell lives in `src/components/layout/app-shell.tsx`.
