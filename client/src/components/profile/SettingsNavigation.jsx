import { cn } from '@/utils/format';

export function SettingsNavigation({ tabs = [], activeTab, onChange }) {
  return (
    <nav
      aria-label="Settings sections"
      className="flex flex-wrap gap-1.5 border-b border-line pb-3 sm:flex-col sm:border-b-0 sm:border-r sm:pb-0 sm:pr-5"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors',
              active
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                : tab.danger
                  ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40'
                  : 'text-content-secondary hover:bg-surface-muted hover:text-content'
            )}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
