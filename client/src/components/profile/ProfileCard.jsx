import { Link } from 'react-router-dom';
import { Avatar } from '@/components/common';
import { VerificationBadge } from './VerificationBadge';
import { ROUTES } from '@/constants/routes';

export function ProfileCard({ user }) {
  if (!user) return null;

  return (
    <Link
      to={ROUTES.AUTHOR_PROFILE(user.username)}
      className="editorial-card flex items-center gap-4 p-4"
    >
      <Avatar src={user.avatar} name={user.name} size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold text-content">{user.name}</p>
          <VerificationBadge isVerified={user.isVerified} />
        </div>
        <p className="truncate text-xs text-content-muted">@{user.username}</p>
      </div>
    </Link>
  );
}
