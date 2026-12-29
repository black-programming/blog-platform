import { NavLink } from 'react-router-dom';
import { ArrowLeft, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Logo } from './Logo';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/format';

export function Sidebar({
  title,
  items = [],
  open = false,
  onClose,
  collapsed = false,
  onToggleCollapse,
}) {
  const renderContent = (isCollapsed = false) => (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'flex items-center border-b border-line py-5',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <Logo compact={isCollapsed} />
        {onClose && !isCollapsed && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-content-muted hover:bg-surface-muted lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {title && !isCollapsed && (
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-content-muted">
            {title}
          </p>
        )}
        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors',
                    isCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
                    isActive
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                      : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                  )
                }
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" />}
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-line p-3 space-y-1">
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'hidden lg:flex w-full items-center rounded-lg py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-muted hover:text-content',
              isCollapsed ? 'justify-center px-2' : 'gap-2 px-3'
            )}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        )}
        <NavLink
          to={ROUTES.HOME}
          title={isCollapsed ? 'Back to BlogSphere' : undefined}
          className={cn(
            'flex items-center rounded-lg py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-surface-muted hover:text-content',
            isCollapsed ? 'justify-center px-2' : 'gap-2 px-3'
          )}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Back to BlogSphere</span>}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-line bg-surface transition-[width] duration-200',
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        )}
      >
        {renderContent(collapsed)}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative z-10 flex h-full w-64 flex-col bg-surface shadow-elevated">
            {renderContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
