import { Link } from 'react-router-dom';
import { Clock, Eye, Heart, MessageCircle, PenLine, PenSquare } from 'lucide-react';
import { Badge, Button } from '@/components/common';
import { DashboardEmptyState } from './DashboardEmptyState';
import { ROUTES } from '@/constants/routes';
import { formatDate, formatNumber } from '@/utils/format';

export function RecentPosts({ posts = [] }) {
  return (
    <div className="editorial-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h3 className="text-base font-bold text-content">Recent posts</h3>
        <Link
          to={ROUTES.DASHBOARD_POSTS}
          className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
        >
          View all
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="p-5">
          <DashboardEmptyState
            icon={PenSquare}
            title="No posts yet"
            description="Create your first draft or publish an essay to start building your audience."
            action={
              <Link to={ROUTES.DASHBOARD_CREATE}>
                <Button size="sm">Create post</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-muted/40 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={post.status === 'PUBLISHED' ? 'success' : 'warning'}>
                    {post.status}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-content-muted">
                    <Clock className="h-3 w-3" />
                    {post.readingTime} min
                  </span>
                  <span className="text-xs text-content-muted">
                    Updated {formatDate(post.updatedAt)}
                  </span>
                </div>
                <Link
                  to={
                    post.status === 'PUBLISHED'
                      ? ROUTES.BLOG_DETAIL(post.slug)
                      : ROUTES.DASHBOARD_EDIT(post.id)
                  }
                  className="block truncate text-sm font-semibold text-content hover:text-primary-600 dark:hover:text-primary-300"
                >
                  {post.title}
                </Link>
                <div className="flex items-center gap-3 text-xs text-content-muted">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {formatNumber(post.viewsCount)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3 w-3" />
                    {formatNumber(post.likesCount)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" />
                    {post.commentsCount}
                  </span>
                </div>
              </div>

              <Link to={ROUTES.DASHBOARD_EDIT(post.id)} className="shrink-0">
                <Button variant="ghost" size="sm">
                  <PenLine className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
