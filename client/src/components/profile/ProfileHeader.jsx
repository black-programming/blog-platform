import { Calendar, MapPin } from 'lucide-react';
import { Avatar } from '@/components/common';
import { VerificationBadge } from './VerificationBadge';
import { SocialLinks } from './SocialLinks';
import { formatDate } from '@/utils/format';

export function ProfileHeader({ user, action, showEmail = false }) {
  if (!user) return null;

  return (
    <div className="editorial-card p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0">
          <Avatar src={user.avatar} name={user.name} size="xl" />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl font-extrabold text-content sm:text-3xl">
                {user.name}
              </h2>
              <VerificationBadge isVerified={user.isVerified} showUnverified={showEmail} />
            </div>
            <p className="text-sm font-medium text-primary-600 dark:text-primary-300">
              @{user.username}
            </p>
            {showEmail && user.email && (
              <p className="text-sm text-content-secondary">{user.email}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {user.bio && (
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-content-secondary sm:text-base">
          {user.bio}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-content-muted">
        {user.location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {user.location}
          </span>
        )}
        {user.createdAt && (
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            Joined {formatDate(user.createdAt)}
          </span>
        )}
      </div>

      <SocialLinks
        website={user.website}
        socialLinks={user.socialLinks}
        className="mt-5"
      />
    </div>
  );
}
