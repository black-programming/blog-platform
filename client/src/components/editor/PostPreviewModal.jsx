import { Clock, X } from 'lucide-react';
import { Avatar, Badge } from '@/components/common';
import { sanitizeHtmlForDisplay } from '@/utils/postUtils';

export function PostPreviewModal({
  open,
  onClose,
  title,
  excerpt,
  content,
  coverImage,
  readingTime,
  author,
  categories = [],
  tags = [],
}) {
  if (!open) return null;

  const safeHtml = sanitizeHtmlForDisplay(content);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Post preview"
    >
      <div className="mx-auto max-w-3xl rounded-card bg-surface shadow-elevated border border-line overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-6 py-4 glass-panel">
          <div className="flex items-center gap-2.5">
            <Badge tone="warning">Private Preview</Badge>
            <span className="text-xs text-content-muted">Only visible to you before publishing</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-lg p-1.5 text-content-muted hover:bg-surface-muted hover:text-content"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <article className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            {categories.map((cat) => (
              <Badge key={cat.id} tone="primary">
                {cat.name}
              </Badge>
            ))}
            <span className="inline-flex items-center gap-1 text-xs font-medium text-content-muted">
              <Clock className="h-3.5 w-3.5" />
              {readingTime} min read
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-content sm:text-4xl leading-tight">
            {title || 'Untitled article'}
          </h1>

          {excerpt && (
            <p className="mt-3 text-lg text-content-secondary leading-relaxed">{excerpt}</p>
          )}

          <div className="mt-6 flex items-center gap-3 border-y border-line py-4">
            <Avatar src={author?.avatar} name={author?.name} size="md" />
            <div>
              <p className="text-sm font-bold text-content">{author?.name || 'Author'}</p>
              <p className="text-xs text-content-muted">@{author?.username}</p>
            </div>
          </div>

          {coverImage && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-line">
              <img src={coverImage} alt={title} className="aspect-[16/9] w-full object-cover" />
            </div>
          )}

          <div
            className="article-prose mt-8"
            dangerouslySetInnerHTML={{ __html: safeHtml || '<p>Nothing written yet.</p>' }}
          />

          {tags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
              {tags.map((tag) => (
                <Badge key={tag.id} tone="neutral">
                  #{tag.name}
                </Badge>
              ))}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
