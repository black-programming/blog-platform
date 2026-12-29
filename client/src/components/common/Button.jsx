import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/format';

const variants = {
  primary: 'gradient-btn border border-transparent',
  secondary:
    'bg-surface-muted text-content hover:bg-primary-50 dark:hover:bg-primary-950/60 border border-line',
  outline:
    'bg-transparent text-content border border-line-strong hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-300',
  ghost:
    'bg-transparent text-content-secondary hover:text-content hover:bg-surface-muted border border-transparent',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-sm',
};

const sizes = {
  sm: 'px-3.5 py-2 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2.5 text-sm gap-2 rounded-control',
  lg: 'px-6 py-3 text-sm sm:text-base gap-2.5 rounded-control',
  icon: 'p-2.5 rounded-control',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-body)] disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
