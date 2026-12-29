import { Link } from 'react-router-dom';
import { BookmarkX, Clock, Feather } from 'lucide-react';
import { Avatar, Badge, Button } from '@/components/common';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/format';

export function SavedBlogCard({ item, onRemove }) {
  const post = item?.post;
  if (!post) return null;

  return (
    <article className="editorial-card flex h-full flex-col overflow-hidden">
      <Link
        to={ROUTES.BLOG_DETAIL(post.slug)}
        className="relative block aspect-[16/10] overflow-hidden bg-surface-muted"
      >
        {post.coverImage ? (
          <img
            src={post.coverImage}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-primary-400/70">
            <Feather className="h-8 w-8" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {post.categories?.[0] && (
            <Badge tone="primary">{post.categories[0].name}</Badge>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-content-muted">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime || 1} min read
          </span>
        </div>

        <Link to={ROUTES.BLOG_DETAIL(post.slug)} className="mt-2.5 block">
          <h3 className="text-lg font-bold text-content line-clamp-2 hover:text-primary-600 dark:hover:text-primary-300">
            {post.title}
          </h3>
        </Link>

        {post.excerpt && (
          <p className="mt-2 text-sm text-content-secondary line-clamp-2">{post.excerpt}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            to={ROUTES.AUTHOR_PROFILE(post.author?.username)}
            className="flex items-center gap-2 min-w-0"
          >
            <Avatar src={post.author?.avatar} name={post.author?.name} size="xs" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-content">{post.author?.name}</p>
              <p className="text-[11px] text-content-muted">
                Saved {formatDate(item.bookmarkedAt)}
              </p>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            title="Remove bookmark"
            aria-label="Remove bookmark"
            onClick={() => onRemove?.(post.id)}
            className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <BookmarkX className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
