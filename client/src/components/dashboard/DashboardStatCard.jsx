import { cn, formatNumber } from '@/utils/format';

export function DashboardStatCard({ label, value, subtext, icon: Icon, accent = 'primary' }) {
  const accentStyles = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-950/70 dark:text-primary-300',
    secondary: 'bg-secondary-50 text-secondary-600 dark:bg-secondary-950/70 dark:text-secondary-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
  };

  return (
    <div className="editorial-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
            {label}
          </p>
          <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-content sm:text-3xl">
            {typeof value === 'number' ? formatNumber(value) : value}
          </p>
          {subtext && <p className="mt-1 text-xs text-content-muted">{subtext}</p>}
        </div>
        {Icon && (
          <div
            className={cn(
              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              accentStyles[accent] || accentStyles.primary
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
