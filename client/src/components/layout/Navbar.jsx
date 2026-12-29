import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Shield } from 'lucide-react';
import { Avatar, Button, Dropdown, SearchBar, ThemeToggle } from '@/components/common';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { Logo } from './Logo';
import { ResponsiveMobileMenu } from './ResponsiveMobileMenu';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/format';

const navLinks = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Explore', to: ROUTES.EXPLORE },
  { label: 'Categories', to: ROUTES.CATEGORIES },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (query) => {
    const trimmed = query.trim();
    navigate(trimmed ? `${ROUTES.EXPLORE}?q=${encodeURIComponent(trimmed)}` : ROUTES.EXPLORE);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.HOME);
  };

  const userMenuItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      onClick: () => navigate(ROUTES.DASHBOARD),
    },
    ...(user?.role === 'ADMIN'
      ? [
          {
            label: 'Admin Console',
            icon: Shield,
            onClick: () => navigate(ROUTES.ADMIN),
          },
        ]
      : []),
    {
      label: 'Log out',
      icon: LogOut,
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 glass-panel border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7 min-w-0">
            <Logo />
            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                        : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              {isAuthenticated && (
                <>
                  <NavLink
                    to={ROUTES.FOLLOWING}
                    className={({ isActive }) =>
                      cn(
                        'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                          : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                      )
                    }
                  >
                    Following
                  </NavLink>
                  <NavLink
                    to={ROUTES.DASHBOARD}
                    className={({ isActive }) =>
                      cn(
                        'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                          : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                      )
                    }
                  >
                    Dashboard
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          <div className="hidden flex-1 max-w-xs lg:block">
            <SearchBar
              size="sm"
              value={search}
              onChange={setSearch}
              onSubmit={handleSearch}
              placeholder="Search articles..."
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <NotificationBell />
                <Dropdown
                trigger={
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full border border-line bg-surface p-1 pr-3 transition-colors hover:border-primary-400"
                  >
                    <Avatar src={user?.avatar} name={user?.name} size="xs" />
                    <span className="hidden max-w-[110px] truncate text-xs font-semibold text-content sm:inline">
                      {user?.name}
                    </span>
                  </button>
                }
                items={userMenuItems}
              />
              </>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <NavLink to={ROUTES.LOGIN}>
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </NavLink>
                <NavLink to={ROUTES.REGISTER}>
                  <Button variant="primary" size="sm">
                    Get started
                  </Button>
                </NavLink>
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-content md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <ResponsiveMobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        links={[
          ...navLinks,
          ...(isAuthenticated ? [{ label: 'Dashboard', to: ROUTES.DASHBOARD }] : []),
          { label: 'About', to: ROUTES.ABOUT },
          { label: 'Contact', to: ROUTES.CONTACT },
        ]}
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearch}
      />
    </>
  );
}
