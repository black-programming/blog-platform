import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/format';

export function Pagination({ currentPage = 1, totalPages = 1, onPageChange, className = '' }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-center gap-1.5', className)}
    >
      <button
        type="button"
        onClick={() => onPageChange?.(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-content-secondary transition-colors hover:border-primary-400 hover:text-content disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((page) => {
        const active = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange?.(page)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2.5 text-sm font-semibold transition-all',
              active
                ? 'gradient-btn'
                : 'border border-line bg-surface text-content-secondary hover:border-primary-400 hover:text-content'
            )}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange?.(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-content-secondary transition-colors hover:border-primary-400 hover:text-content disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
