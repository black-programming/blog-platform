import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { Button, SearchBar } from '@/components/common';
import { Logo } from './Logo';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/format';

export function ResponsiveMobileMenu({
  open,
  onClose,
  links = [],
  search = '',
  onSearchChange,
  onSearchSubmit,
}) {
  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-[85%] max-w-xs flex-col glass-strong p-5 shadow-elevated">
        <div className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-content-muted hover:bg-surface-muted hover:text-content"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <SearchBar
            size="sm"
            value={search}
            onChange={onSearchChange}
            onSubmit={onSearchSubmit}
            placeholder="Search articles..."
          />
        </div>

        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                    : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
          <NavLink to={ROUTES.LOGIN} onClick={onClose}>
            <Button variant="outline" className="w-full">
              Log in
            </Button>
          </NavLink>
          <NavLink to={ROUTES.REGISTER} onClick={onClose}>
            <Button variant="primary" className="w-full">
              Get started
            </Button>
          </NavLink>
        </div>
      </aside>
    </div>
  );
}
