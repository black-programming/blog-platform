import { forwardRef, useId } from 'react';
import { cn } from '@/utils/format';

export const Input = forwardRef(function Input(
  { label, error, helperText, leftIcon: LeftIcon, rightElement, className = '', id, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-content">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <LeftIcon className="pointer-events-none absolute left-3.5 h-4 w-4 text-content-muted" />
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-content placeholder:text-content-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500',
            LeftIcon ? 'pl-10' : '',
            rightElement ? 'pr-10' : '',
            error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : 'border-line-strong',
            className
          )}
          {...props}
        />
        {rightElement && <div className="absolute right-3 flex items-center">{rightElement}</div>}
      </div>
      {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
      {!error && helperText && <p className="text-xs text-content-muted">{helperText}</p>}
    </div>
  );
});
