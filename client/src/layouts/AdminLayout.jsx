import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Shield } from 'lucide-react';
import { Avatar, Badge, Button, ThemeToggle } from '@/components/common';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function AdminLayout({ sidebarItems = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.HOME);
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-body)]">
      <Sidebar
        title="Admin Console"
        items={sidebarItems}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        {/* Visually distinct admin accent strip */}
        <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600" />
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line glass-panel px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-content lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="h-5 w-5 shrink-0 text-secondary-600 dark:text-secondary-400" />
              <h1 className="truncate text-base font-bold text-content sm:text-lg">
                Admin Console
              </h1>
            </div>
            <Badge tone="secondary" className="hidden sm:inline-flex">
              ADMIN
            </Badge>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <NotificationBell />
            <div className="flex items-center gap-2.5">
              <Avatar src={user?.avatar} name={user?.name || 'Admin'} size="sm" />
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-content">{user?.name}</p>
                <p className="text-[11px] text-content-muted">Administrator</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Log out">
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Log out</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
