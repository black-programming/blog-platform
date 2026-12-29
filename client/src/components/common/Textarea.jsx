import { forwardRef, useId } from 'react';
import { cn } from '@/utils/format';

export const Textarea = forwardRef(function Textarea(
  { label, error, helperText, rows = 4, className = '', id, ...props },
  ref
) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-content">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          'w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-content placeholder:text-content-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-y',
          error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : 'border-line-strong',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && helperText && <p className="text-xs text-content-muted">{helperText}</p>}
    </div>
  );
});
