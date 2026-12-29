import { Check, Trash2 } from 'lucide-react';
import { formatDate } from '@/utils/format';

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaCard({ item, selected = false, onSelect, onDelete }) {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl border transition-all bg-surface ${
        selected
          ? 'border-primary-500 ring-2 ring-primary-500/30'
          : 'border-line hover:border-primary-400'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className="block w-full text-left"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
          <img
            src={item.url}
            alt={item.altText || item.filename}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {selected && (
            <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-white shadow">
              <Check className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <div className="p-2.5 space-y-0.5">
          <p className="truncate text-xs font-semibold text-content">{item.filename}</p>
          <p className="text-[11px] text-content-muted">
            {formatBytes(item.size)}
            {item.width && item.height ? ` · ${item.width}×${item.height}` : ''}
          </p>
          <p className="text-[10px] text-content-muted">{formatDate(item.createdAt)}</p>
        </div>
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item);
          }}
          aria-label={`Delete ${item.filename}`}
          title="Delete image"
          className="absolute left-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/70 text-white opacity-0 transition-opacity hover:bg-rose-600 group-hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
