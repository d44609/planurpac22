import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
  LayoutDashboard, BookOpen, ClipboardList, CalendarDays, Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/materias', label: 'Materias', icon: BookOpen },
  { to: '/entregas', label: 'Entregas', icon: ClipboardList },
  { to: '/calendario', label: 'Calendario', icon: CalendarDays },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
];

// ---- Desktop Sidebar ----

export function Sidebar({ userName }: { userName: string }) {
  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-surface-1 border-r border-white/8 fixed left-0 top-0 bottom-0 z-40">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/8">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">📋</span>
          <span className="font-semibold text-white tracking-tight">Entrega Clara</span>
        </div>
        <p className="text-xs text-muted mt-2 truncate">Hola, <span className="text-accent font-medium">{userName}</span></p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-150',
                isActive
                  ? 'bg-accent/15 text-accent font-medium'
                  : 'text-muted hover:text-white hover:bg-white/6',
              )
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/8">
        <p className="text-xs text-muted/50">v1.0.0</p>
      </div>
    </aside>
  );
}

// ---- Mobile Bottom Nav ----

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-1/95 backdrop-blur-md border-t border-white/10">
      <div className="flex items-center justify-around px-2 py-2 safe-area-pb">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] transition-all',
                isActive ? 'text-accent' : 'text-muted',
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

// ---- Page Layout ----

export function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="md:ml-60 min-h-screen pb-20 md:pb-6">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-8">
        {children}
      </div>
    </main>
  );
}

// ---- Page Header ----

export function PageHeader({
  title, subtitle, action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
