import { Link, Outlet } from '@tanstack/react-router';
import {
  CalendarDays,
  ChartColumn,
  House,
  Medal,
  Swords,
  Trophy,
  type LucideIcon,
} from 'lucide-react';

const navItems: {
  to:
    | '/'
    | '/seasons'
    | '/champions'
    | '/all-time'
    | '/head-to-head'
    | '/records';
  label: string;
  /** Fits the phone tab bar. */
  shortLabel?: string;
  icon: LucideIcon;
}[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/seasons', label: 'Seasons', icon: CalendarDays },
  { to: '/champions', label: 'Champions', shortLabel: 'Champs', icon: Trophy },
  { to: '/all-time', label: 'All-time', icon: ChartColumn },
  {
    to: '/head-to-head',
    label: 'Head-to-head',
    shortLabel: 'H2H',
    icon: Swords,
  },
  { to: '/records', label: 'Records', icon: Medal },
];

export function AppLayout() {
  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-20 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
          <Link to="/" className="text-lg font-bold tracking-tight">
            DLVT
          </Link>
          <nav className="hidden gap-5 text-sm sm:flex" aria-label="Main">
            {navItems.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === '/', includeSearch: false }}
                className="text-muted-foreground transition-colors hover:text-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pb-12">
        <Outlet />
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        {navItems.map(({ to, label, shortLabel, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === '/', includeSearch: false }}
            className="flex flex-col items-center gap-1 py-2 text-xs text-muted-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
          >
            <Icon className="size-5" aria-hidden />
            {shortLabel ?? label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
