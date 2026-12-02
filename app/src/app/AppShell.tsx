import {
  AlertTriangle,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { CommandPalette } from '../components/CommandPalette';
import { CreateMenu } from '../components/CreateMenu';
import { SkilloraLogo } from '../components/SkilloraLogo';
import { useDatabase } from '../data/db/databaseContext';
import { useAuth } from '../data/firebase/useAuth';
import { useAchievements } from '../hooks/useAchievements';
import { useTheme } from './themeContext';
import {
  ALL_NAV_ITEMS,
  EXTRA_ROUTE_TITLES,
  MOBILE_PRIMARY_PATHS,
  NAV_GROUPS,
  type NavItem,
} from './navigation';

function SidebarContent({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const { db } = useDatabase();
  const { user, signOut } = useAuth();
  const { rank, totalXp } = useAchievements();
  const [displayName, setDisplayName] = useState('Learner');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    async function loadProfile() {
      const p = await db!.userProfiles.toCollection().first();
      if (cancelled || !p) return;
      setDisplayName(p.displayName || 'Learner');
      setAvatarUrl(p.avatarUrl);
    }
    void loadProfile();
    const handleUpdate = () => void loadProfile();
    window.addEventListener('skillora-profile-updated', handleUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener('skillora-profile-updated', handleUpdate);
    };
  }, [db]);

  return (
    <div className="flex h-full flex-col bg-surface-nav text-white">
      <div
        className={[
          'flex h-16 items-center border-b border-white/10',
          collapsed ? 'justify-center px-2' : 'justify-between px-4',
        ].join(' ')}
      >
        <Link
          to="/"
          onClick={onNavigate}
          aria-label="Skillora Home"
          className="rounded-lg focus-visible:outline-white"
        >
          <SkilloraLogo variant={collapsed ? 'mark' : 'full'} tone="light" />
        </Link>
        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="hidden rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2.5 py-4">
        <div className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.id}>
              {!collapsed ? (
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>
              ) : null}
              <ul className="mt-1.5 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === '/'}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          [
                            'flex items-center rounded-xl py-2 text-sm font-medium transition-colors',
                            collapsed ? 'justify-center px-2' : 'gap-3 px-3',
                            isActive
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-slate-200 hover:bg-white/10 hover:text-white',
                          ].join(' ')
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/10 px-3 py-3 text-xs text-slate-400">
        {collapsed && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 px-1">
            <Link
              to="/profile"
              onClick={onNavigate}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-white/10"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-primary/25 text-white">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-white">
                  {displayName}
                </span>
                <span className="block truncate font-mono text-[11px] text-achievement">
                  {rank.title} · {totalXp} XP
                </span>
              </span>
            </Link>
            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="shrink-0 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                Sign out
              </button>
            ) : (
              <Link
                to="/login"
                className="shrink-0 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                Sign in
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function resolveHeaderTitle(pathname: string): string {
  const matched = ALL_NAV_ITEMS.find((item) => item.path === pathname);
  if (matched) return matched.title;
  if (EXTRA_ROUTE_TITLES[pathname]) return EXTRA_ROUTE_TITLES[pathname];
  if (pathname.startsWith('/roles/')) return 'Career Track Detail';
  if (pathname.startsWith('/journeys/')) return 'Roadmap Detail';
  if (pathname.startsWith('/courses/')) return 'Skill Hub · Course';
  if (pathname.startsWith('/lessons/')) return 'Missions';
  return ALL_NAV_ITEMS[0].title;
}

export function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading, configured } = useAuth();
  const { status: dbStatus, error: dbError, retry: retryDb } = useDatabase();
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('skillora-sidebar-collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const location = useLocation();
  const mobileMenuOpen = openMenuPath === location.pathname;

  const headerTitle = resolveHeaderTitle(location.pathname);

  const mobileQuickItems = MOBILE_PRIMARY_PATHS.map((path) =>
    ALL_NAV_ITEMS.find((item) => item.path === path)
  ).filter((item): item is NavItem => Boolean(item));

  function toggleSidebar() {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('skillora-sidebar-collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (event.key === 'Escape' && mobileMenuOpen) {
        setOpenMenuPath(null);
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [mobileMenuOpen]);

  if (configured && authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-sm text-text-muted">
        Connecting to your Skillora cloud workspace…
      </div>
    );
  }

  if (configured && !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop persistent sidebar */}
        <aside
          className={[
            'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:transition-all lg:duration-200',
            sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[260px]',
          ].join(' ')}
        >
          <SidebarContent collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />
        </aside>

        {/* Mobile/Tablet slide-over drawer */}
        {mobileMenuOpen ? (
          <div
            className="fixed inset-0 z-40 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setOpenMenuPath(null)}
              className="fixed inset-0 bg-navy/60 backdrop-blur-xs"
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col shadow-2xl">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setOpenMenuPath(null)}
                className="absolute top-3.5 right-3 z-20 rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <SidebarContent onNavigate={() => setOpenMenuPath(null)} />
            </div>
          </div>
        ) : null}

        {/* Main column */}
        <div
          className={[
            'flex min-w-0 flex-1 flex-col transition-all duration-200',
            sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]',
          ].join(' ')}
        >
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-xs sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpenMenuPath(location.pathname)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text hover:bg-surface-elevated lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-bold tracking-tight text-text">
                  {headerTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search workspace (Ctrl+K)"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-text-muted transition-colors hover:bg-surface-elevated hover:text-text"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden rounded border border-border bg-surface-elevated px-1.5 py-0.5 text-[10px] font-medium md:inline">
                  Ctrl K
                </kbd>
              </button>
              <CreateMenu />
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text transition-all duration-150 hover:bg-surface-elevated active:scale-95"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-navy" aria-hidden="true" />
                )}
              </button>
            </div>
          </header>

          <main
            id="main-content"
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:py-8 lg:pb-10"
          >
            {dbStatus === 'error' ? (
              <div
                role="alert"
                className="mb-6 flex flex-col gap-3 rounded-2xl border border-warning/40 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-sm font-bold text-text">
                      Local storage unavailable
                    </h2>
                    <p className="mt-0.5 text-sm text-text-muted">
                      {dbError ?? 'Unable to open IndexedDB. Check browser storage permissions.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={retryDb}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry
                </button>
              </div>
            ) : null}
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-surface/95 backdrop-blur-xs md:hidden"
      >
        {mobileQuickItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium',
                  isActive ? 'text-primary' : 'text-text-muted',
                ].join(' ')
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setOpenMenuPath(location.pathname)}
          className="flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium text-text-muted"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
