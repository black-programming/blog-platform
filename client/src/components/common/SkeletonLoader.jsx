import { cn } from '@/utils/format';

export function SkeletonLoader({ className = '', variant = 'card' }) {
  if (variant === 'line') {
    return <div className={cn('h-4 w-full animate-pulse rounded-md bg-surface-muted', className)} />;
  }

  return (
    <div className={cn('editorial-card overflow-hidden p-0', className)} aria-hidden="true">
      <div className="aspect-[16/9] w-full animate-pulse bg-surface-muted" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-24 animate-pulse rounded-full bg-surface-muted" />
        <div className="h-5 w-4/5 animate-pulse rounded-md bg-surface-muted" />
        <div className="h-4 w-full animate-pulse rounded-md bg-surface-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded-md bg-surface-muted" />
        <div className="flex items-center gap-3 pt-2">
          <div className="h-8 w-8 animate-pulse rounded-full bg-surface-muted" />
          <div className="h-3.5 w-28 animate-pulse rounded-md bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
