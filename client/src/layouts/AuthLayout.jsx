import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/common';
import { Logo } from '@/components/layout/Logo';
import { ROUTES } from '@/constants/routes';

export function AuthLayout() {
  return (
    <div className="min-h-screen ambient-bg flex flex-col">
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Logo />
        <div className="flex items-center gap-3">
          <Link
            to={ROUTES.HOME}
            className="hidden items-center gap-1.5 text-sm font-medium text-content-secondary hover:text-content sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md">
          <div className="editorial-card glass-strong p-6 sm:p-8 shadow-elevated">
            <Outlet />
          </div>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-content-muted">
            <Sparkles className="h-3.5 w-3.5 text-primary-500" />
            Secured with JWT access tokens & HttpOnly refresh cookies.
          </p>
        </div>
      </main>
    </div>
  );
}
