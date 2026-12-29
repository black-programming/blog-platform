import { cn } from '@/utils/format';

const tones = {
  primary: 'bg-primary-50 text-primary-700 border-primary-200/80 dark:bg-primary-950/60 dark:text-primary-300 dark:border-primary-800/60',
  secondary: 'bg-secondary-50 text-secondary-700 border-secondary-200/80 dark:bg-secondary-950/60 dark:text-secondary-300 dark:border-secondary-800/60',
  neutral: 'bg-surface-muted text-content-secondary border-line',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50',
  danger: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/50',
};

export function Badge({ children, tone = 'primary', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight whitespace-nowrap',
        tones[tone] || tones.primary,
        className
      )}
    >
      {children}
    </span>
  );
}
