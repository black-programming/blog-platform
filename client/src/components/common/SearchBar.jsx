import { Search, X } from 'lucide-react';
import { cn } from '@/utils/format';

export function SearchBar({
  value = '',
  onChange,
  onSubmit,
  placeholder = 'Search articles, topics, or authors...',
  className = '',
  size = 'md',
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className={cn('relative w-full', className)} role="search">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'w-full rounded-full border border-line-strong bg-surface/90 text-content placeholder:text-content-muted transition-all focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500',
          size === 'sm' ? 'py-2 pl-9 pr-8 text-xs' : 'py-2.5 pl-10 pr-9 text-sm'
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-content-muted hover:bg-surface-muted hover:text-content"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}
