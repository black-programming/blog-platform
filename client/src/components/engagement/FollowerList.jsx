import { Link } from 'react-router-dom';
import { Avatar, EmptyState } from '@/components/common';
import { VerificationBadge } from '@/components/profile/VerificationBadge';
import { FollowButton } from './FollowButton';
import { ROUTES } from '@/constants/routes';

export function FollowerList({ users = [], emptyTitle = 'No followers yet' }) {
  if (!users || users.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description="When readers follow this profile, they will appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {users.map((item) => (
        <div
          key={item.id}
          className="editorial-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <Link to={ROUTES.AUTHOR_PROFILE(item.username)} className="flex items-center gap-3 min-w-0">
            <Avatar src={item.avatar} name={item.name} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-content hover:text-primary-600 dark:hover:text-primary-300">
                  {item.name}
                </p>
                <VerificationBadge isVerified={item.isVerified} />
              </div>
              <p className="truncate text-xs text-content-muted">
                @{item.username} · {item.postsCount ?? 0} posts
              </p>
              {item.bio && (
                <p className="mt-1 line-clamp-1 text-xs text-content-secondary">{item.bio}</p>
              )}
            </div>
          </Link>

          <FollowButton targetUserId={item.id} size="sm" />
        </div>
      ))}
    </div>
  );
}
