import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';
import { cn, formatNumber } from '@/utils/format';

export function LikeButton({
  postId,
  initialLiked = false,
  initialCount = 0,
  size = 'md',
  onChange,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(Boolean(initialLiked));
  const [count, setCount] = useState(Number(initialCount) || 0);
  const [busy, setBusy] = useState(false);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (!postId || busy) return;

    const prevLiked = liked;
    const prevCount = count;
    const nextLiked = !liked;

    setLiked(nextLiked);
    setCount(Math.max(0, prevCount + (nextLiked ? 1 : -1)));
    setBusy(true);

    try {
      const res = nextLiked
        ? await engagementService.likePost(postId)
        : await engagementService.unlikePost(postId);
      const serverLiked = Boolean(res.data?.liked);
      const serverCount = res.data?.likesCount ?? count;
      setLiked(serverLiked);
      setCount(serverCount);
      onChange?.({ liked: serverLiked, likesCount: serverCount });
    } catch {
      // Rollback on failure
      setLiked(prevLiked);
      setCount(prevCount);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike post' : 'Like post'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold transition-all active:scale-95',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
        liked
          ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300'
          : 'border-line bg-surface-muted/60 text-content-secondary hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-300'
      )}
    >
      <Heart className={cn('h-3.5 w-3.5', liked ? 'fill-current' : '')} />
      <span>{formatNumber(count)}</span>
    </button>
  );
}
