import { cn } from '@/utils/format';

export function PageContainer({ children, size = 'default', className = '' }) {
  const maxWidth =
    size === 'reading'
      ? 'max-w-reading'
      : size === 'narrow'
        ? 'max-w-4xl'
        : 'max-w-container';

  return (
    <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', maxWidth, className)}>
      {children}
    </div>
  );
}
