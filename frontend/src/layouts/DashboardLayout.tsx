import { useState } from 'react';
import {
  ArrowLeftRight,
  LayoutDashboard,
  Menu,
  Wallet,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Typography } from '../components/ui';

const NAV_ITEMS = [
  {
    label: 'Overview',
    subtitle: 'Executive summary & cash flow analytics',
    to: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Transactions',
    subtitle: 'Ledger, categorization & audit trail',
    to: '/transactions',
    icon: ArrowLeftRight,
  },
] as const;

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const closeSidebar = () => setSidebarOpen(false);
  const activeNav = NAV_ITEMS.find((item) =>
    item.to === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.to),
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-mist-subtle)] text-[var(--text-primary)]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[var(--bg-inverse)]/40 backdrop-blur-xs lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-card)] transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5 sm:h-[72px]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[var(--violet)] text-white shadow-[var(--shadow-xs)]">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-[var(--text-primary)]">
                Money Dashboard
              </span>
              <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                Personal Finance
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-[2px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          <Typography
            variant="overline"
            color="muted"
            className="mb-2 block px-3"
          >
            Workspace
          </Typography>
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[2px] px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'border-l-2 border-[var(--violet)] bg-[var(--violet-tint)] font-semibold text-[var(--violet)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[var(--border)] px-5 py-3.5">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Reporting Currency
          </span>
          <span className="mt-0.5 block text-xs font-semibold text-[var(--text-primary)]">
            INR (₹) · Local Ledger
          </span>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b-2 border-[var(--border)] bg-[var(--bg-card)]/95 px-3 shadow-[var(--shadow-xs)] backdrop-blur-md sm:h-[72px] sm:px-4 lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-[2px] border border-[var(--border)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span
              className="hidden h-7 w-1 shrink-0 rounded-[1px] bg-[var(--violet)] sm:block"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
                {activeNav?.label ?? 'Money Dashboard'}
              </h1>
              {activeNav?.subtitle && (
                <p className="hidden truncate text-xs font-medium text-[var(--text-muted)] sm:block">
                  {activeNav.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border)] bg-[var(--bg-mist-subtle)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--violet)]" />
              Cash Flow & Expense Analytics
            </span>
          </div>
        </header>

        <main className="flex-1 px-3 py-3 sm:px-4 sm:py-4 lg:px-5">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
