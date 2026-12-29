import { FileSearch } from 'lucide-react';
import { cn } from '@/utils/format';

export function EmptyState({
  icon: Icon = FileSearch,
  title = 'Nothing found',
  description = 'Try adjusting your filters or search query.',
  action,
  className = '',
}) {
  return (
    <div
      className={cn(
        'editorial-card flex flex-col items-center justify-center px-6 py-14 text-center',
        className
      )}
    >
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-content">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-content-secondary">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
