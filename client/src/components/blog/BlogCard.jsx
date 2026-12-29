import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Feather, Heart, MessageCircle } from 'lucide-react';
import { Avatar, Badge } from '@/components/common';
import { ROUTES } from '@/constants/routes';
import { cn, formatDate, formatNumber } from '@/utils/format';

export function BlogCard({ post, variant = 'default', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!post) return null;

  const isFeatured = variant === 'featured';
  const isList = variant === 'list';

  const primaryCategory = post.category || post.categories?.[0] || null;
  const readLabel = post.readTime || (post.readingTime ? `${post.readingTime} min read` : '1 min read');
  const likesCount = post.counts?.likes ?? post.likes ?? 0;
  const commentsCount = post.counts?.comments ?? post.commentsCount ?? 0;
  const viewsCount = post.viewsCount ?? 0;

  return (
    <article
      className={cn(
        'editorial-card group flex h-full flex-col overflow-hidden',
        isFeatured ? 'md:grid md:grid-cols-12' : '',
        isList ? 'sm:flex-row' : '',
        className
      )}
    >
      <Link
        to={ROUTES.BLOG_DETAIL(post.slug)}
        className={cn(
          'relative block overflow-hidden bg-gradient-to-br from-primary-100 via-secondary-50 to-surface-muted dark:from-primary-950/60 dark:via-secondary-950/40 dark:to-surface-muted shrink-0',
          isFeatured
            ? 'aspect-[16/10] md:col-span-7 md:aspect-auto md:min-h-[340px]'
            : isList
              ? 'aspect-[16/10] sm:aspect-auto sm:w-64'
              : 'aspect-[16/10]'
        )}
      >
        {post.coverImage && !imgFailed ? (
          <img
            src={post.coverImage}
            alt={post.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full min-h-[160px] w-full items-center justify-center text-primary-400/70">
            <Feather className="h-10 w-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </Link>

      <div
        className={cn(
          'flex flex-1 flex-col p-5 sm:p-6',
          isFeatured ? 'md:col-span-5 md:justify-center md:p-8' : ''
        )}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {primaryCategory && (
            <Link to={ROUTES.CATEGORY_DETAIL(primaryCategory.slug)}>
              <Badge tone="primary">{primaryCategory.name}</Badge>
            </Link>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-medium text-content-muted">
            <Clock className="h-3.5 w-3.5" />
            {readLabel}
          </span>
        </div>

        <Link to={ROUTES.BLOG_DETAIL(post.slug)} className="mt-3 block">
          <h3
            className={cn(
              'font-bold leading-snug text-content transition-colors group-hover:text-primary-600 dark:group-hover:text-primary-300',
              isFeatured ? 'text-2xl sm:text-3xl' : 'text-lg'
            )}
          >
            {post.title}
          </h3>
        </Link>

        {post.excerpt && (
          <p
            className={cn(
              'mt-2.5 text-sm leading-relaxed text-content-secondary',
              isFeatured ? 'line-clamp-3 sm:text-base' : 'line-clamp-2'
            )}
          >
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            to={post.author?.username ? ROUTES.AUTHOR_PROFILE(post.author.username) : ROUTES.EXPLORE}
            className="flex items-center gap-2.5 min-w-0"
          >
            <Avatar src={post.author?.avatar} name={post.author?.name} size="xs" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-content hover:text-primary-600 dark:hover:text-primary-300">
                {post.author?.name}
              </p>
              <p className="text-[11px] text-content-muted">{formatDate(post.publishedAt)}</p>
            </div>
          </Link>

          <div className="flex items-center gap-3 text-xs text-content-muted shrink-0">
            {viewsCount > 0 && (
              <span className="inline-flex items-center gap-1" title="Views">
                <Eye className="h-3.5 w-3.5" />
                {formatNumber(viewsCount)}
              </span>
            )}
            <span className="inline-flex items-center gap-1" title="Likes">
              <Heart className="h-3.5 w-3.5" />
              {formatNumber(likesCount)}
            </span>
            <span className="inline-flex items-center gap-1" title="Comments">
              <MessageCircle className="h-3.5 w-3.5" />
              {commentsCount}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
