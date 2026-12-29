import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/format';

export function LoadingSpinner({ label = 'Loading...', fullScreen = false, className = '' }) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-3 py-12 text-content-secondary',
        fullScreen ? 'min-h-[60vh]' : '',
        className
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-primary-600 dark:text-primary-400" />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );
}
