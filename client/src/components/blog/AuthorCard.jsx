import { Link } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import { Avatar, Button } from '@/components/common';
import { ROUTES } from '@/constants/routes';
import { formatNumber } from '@/utils/format';

export function AuthorCard({ author }) {
  if (!author) return null;

  return (
    <div className="editorial-card flex flex-col p-6">
      <div className="flex items-center gap-3.5 min-w-0">
        <Avatar src={author.avatar} name={author.name} size="lg" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-content">{author.name}</h3>
            {(author.isVerified || author.verified) && (
              <BadgeCheck className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
            )}
          </div>
          <p className="truncate text-xs font-medium text-content-muted">
            @{author.username}
          </p>
        </div>
      </div>

      {author.bio && (
        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-content-secondary">
          {author.bio}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex items-center gap-3 text-xs text-content-muted">
          <span>
            <strong className="font-semibold text-content">{author.postsCount ?? 0}</strong> posts
          </span>
          <span>
            <strong className="font-semibold text-content">{formatNumber(author.followers ?? 0)}</strong> followers
          </span>
        </div>
        <Link to={ROUTES.AUTHOR_PROFILE(author.username)}>
          <Button variant="secondary" size="sm">
            View profile
          </Button>
        </Link>
      </div>
    </div>
  );
}
