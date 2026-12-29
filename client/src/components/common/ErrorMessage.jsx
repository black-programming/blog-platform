import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils/format';

export function ErrorMessage({ title, message, className = '' }) {
  if (!message && !title) return null;
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-control border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200',
        className
      )}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className={title ? 'mt-0.5 opacity-90' : ''}>{message}</p>}
      </div>
    </div>
  );
}
