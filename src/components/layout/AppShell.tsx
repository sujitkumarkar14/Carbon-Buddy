import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Suspense, useState } from 'react';
import { AuthStatusBanner } from '@/components/layout/AuthStatusBanner';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { isDemoMode } from '@/lib/google/providerFactory';

const mainLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/today', label: 'Today', icon: 'lightbulb' },
  { to: '/commute', label: 'Commute', icon: 'commute' },
  { to: '/travel', label: 'Travel', icon: 'route' },
];

const insightLinks = [
  { to: '/weather', label: 'Weather', icon: 'cloud' },
  { to: '/aqi', label: 'Air quality', icon: 'aq' },
  { to: '/ai-footprint', label: 'AI footprint', icon: 'auto_awesome' },
  { to: '/report', label: 'Report', icon: 'monitoring' },
];

const accountLinks = [{ to: '/profile', label: 'Profile', icon: 'account_circle' }];

const allLinks = [...mainLinks, ...insightLinks, ...accountLinks];

const bottomTabs = [
  { to: '/dashboard', label: 'Home', icon: 'dashboard' },
  { to: '/today', label: 'Today', icon: 'lightbulb' },
  { to: '/commute', label: 'Commute', icon: 'commute' },
  { to: '/travel', label: 'Travel', icon: 'route' },
  { to: '/profile', label: 'Profile', icon: 'account_circle' },
];

const shelllessRoutes = new Set(['/', '/onboarding']);
const fullBleedRoutes = new Set(['/']);

const navItemClass = (isActive: boolean) =>
  `flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
    isActive
      ? 'bg-primary/10 font-semibold text-primary'
      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
  }`;

const headerNavClass = (isActive: boolean) =>
  `flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition-all ${
    isActive
      ? 'bg-primary/10 font-semibold text-primary'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
  }`;

export const AppShell = () => {
  const { theme, toggleTheme } = useTheme();
  const { signedIn, displayName, loading: authLoading } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const showShell = !shelllessRoutes.has(location.pathname);
  const fullBleed = fullBleedRoutes.has(location.pathname);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-3 focus:py-1.5 focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-max-width items-center gap-3 px-margin-mobile md:px-margin-desktop">
          <Link to="/" className="flex shrink-0 items-center gap-2 hover:opacity-80">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <Icon name="eco" size="sm" className="text-primary-foreground" />
            </div>
            <span className="font-display hidden text-base font-semibold sm:block">
              Carbon Autopilot
            </span>
          </Link>

          {showShell ? (
            <nav className="ml-2 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
              {mainLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => headerNavClass(isActive)}
                >
                  <Icon name={link.icon} size="sm" />
                  {link.label}
                </NavLink>
              ))}
            </nav>
          ) : null}

          <div className="ml-auto flex items-center gap-2">
            {isDemoMode() ? (
              <span className="hidden items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 sm:inline-flex dark:border-amber-800/40 dark:bg-amber-900/20 dark:text-amber-400">
                <Icon name="auto_awesome" size="sm" />
                Demo
              </span>
            ) : null}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Toggle dark mode"
            >
              <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} size="sm" />
            </button>
            {!authLoading && signedIn ? (
              <Link
                to="/profile"
                className={`hidden items-center gap-2 rounded-xl px-2.5 py-1 transition-colors sm:flex ${
                  location.pathname === '/profile' ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                }`}
                title={`Signed in as ${displayName}`}
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[8rem] truncate text-sm font-medium">
                  {displayName.split(' ')[0]}
                </span>
              </Link>
            ) : (
              <Link to="/profile" className="hidden sm:inline">
                <Button size="sm" variant="secondary">
                  <Icon name="account_circle" size="sm" />
                  Sign in
                </Button>
              </Link>
            )}
            {showShell ? (
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-muted lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}
              >
                <Icon name="menu" size="sm" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {showShell ? <AuthStatusBanner /> : null}

      <div className="mx-auto flex w-full max-w-max-width flex-1 overflow-hidden">
        {showShell ? (
          <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-sidebar px-3 py-6 lg:flex">
            {[
              { label: 'Main', links: mainLinks },
              { label: 'Insights', links: insightLinks },
              { label: 'Account', links: accountLinks },
            ].map((section) => (
              <div key={section.label} className="mb-5">
                <div className="mb-1.5 px-3 text-[11px] font-semibold tracking-widest text-muted-foreground/50 uppercase">
                  {section.label}
                </div>
                <nav aria-label={section.label} className="flex flex-col gap-0.5">
                  {section.links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) => navItemClass(isActive)}
                    >
                      <Icon name={link.icon} size="sm" />
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
            ))}
            <NavLink
              to="/onboarding"
              className={({ isActive }) => `${navItemClass(isActive)} mt-auto`}
            >
              <Icon name="tune" size="sm" />
              Carbon Twin setup
            </NavLink>
          </aside>
        ) : null}

        <main
          id="main-content"
          className={`min-w-0 flex-1 overflow-y-auto ${
            fullBleed ? '' : 'px-margin-mobile py-8 md:px-margin-desktop'
          } ${showShell ? 'pb-20 lg:pb-8' : ''}`}
        >
          <Suspense
            fallback={
              <p role="status" aria-live="polite" className="text-muted-foreground">
                Loading page...
              </p>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>

      {showShell ? (
        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex">
            {bottomTabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon name={tab.icon} size="sm" className={isActive ? 'scale-110' : ''} />
                    <span>{tab.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      ) : null}

      {drawerOpen ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-50 bg-black/40 lg:hidden"
            aria-label="Close navigation menu"
            onClick={closeDrawer}
          />
          <div className="fixed top-0 right-0 bottom-0 z-50 flex w-72 flex-col border-l border-border bg-background px-4 py-6 lg:hidden">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-base font-semibold">Menu</span>
              <button
                type="button"
                onClick={closeDrawer}
                className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-muted"
                aria-label="Close menu"
              >
                <Icon name="close" size="sm" />
              </button>
            </div>
            <nav
              className="flex flex-1 flex-col gap-0.5 overflow-y-auto"
              aria-label="Mobile drawer"
            >
              {allLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => navItemClass(isActive)}
                  onClick={closeDrawer}
                >
                  <Icon name={link.icon} size="sm" />
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/onboarding"
                className={({ isActive }) => navItemClass(isActive)}
                onClick={closeDrawer}
              >
                <Icon name="tune" size="sm" />
                Carbon Twin setup
              </NavLink>
            </nav>
          </div>
        </>
      ) : null}

      <footer className="mt-auto border-t border-border bg-muted/20 px-margin-mobile py-6 text-center text-body-sm text-muted-foreground md:px-margin-desktop">
        <div className="mx-auto flex max-w-max-width flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2">
            <Icon name="eco" size="sm" className="text-primary" />
            Carbon Autopilot · Bengaluru, India
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link to="/data-privacy" className="hover:text-foreground">
              Data
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
