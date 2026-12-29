import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';

export function FollowButton({ targetUserId, initialFollowing = false, size = 'sm', onChange }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [following, setFollowing] = useState(Boolean(initialFollowing));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFollowing(Boolean(initialFollowing));
  }, [initialFollowing]);

  if (!targetUserId || user?.id === targetUserId) return null;

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (busy) return;

    const prev = following;
    const next = !following;
    setFollowing(next);
    setBusy(true);

    try {
      const res = next
        ? await engagementService.followUser(targetUserId)
        : await engagementService.unfollowUser(targetUserId);
      const serverVal = Boolean(res.data?.following);
      setFollowing(serverVal);
      onChange?.({
        following: serverVal,
        followersCount: res.data?.followersCount,
      });
    } catch {
      setFollowing(prev);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      size={size}
      variant={following ? 'outline' : 'primary'}
      loading={busy}
      onClick={handleToggle}
    >
      {following ? (
        <>
          <UserCheck className="h-4 w-4" />
          Following
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4" />
          Follow
        </>
      )}
    </Button>
  );
}
