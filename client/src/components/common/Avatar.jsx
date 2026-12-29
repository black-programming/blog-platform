import { useState } from 'react';
import { cn, getInitials } from '@/utils/format';

const sizeClasses = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({ src, name = '', size = 'md', className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        aria-label={name}
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-secondary-600 font-semibold text-white ring-2 ring-surface',
          sizeClasses[size] || sizeClasses.md,
          className
        )}
      >
        {getInitials(name) || 'BS'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className={cn(
        'shrink-0 rounded-full object-cover ring-2 ring-surface',
        sizeClasses[size] || sizeClasses.md,
        className
      )}
    />
  );
}
