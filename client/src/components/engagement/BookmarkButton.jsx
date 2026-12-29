import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/format';

export function BookmarkButton({
  postId,
  initialBookmarked = false,
  size = 'md',
  showLabel = false,
  onChange,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [bookmarked, setBookmarked] = useState(Boolean(initialBookmarked));
  const [busy, setBusy] = useState(false);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (!postId || busy) return;

    const prev = bookmarked;
    const next = !bookmarked;
    setBookmarked(next);
    setBusy(true);

    try {
      const res = next
        ? await engagementService.bookmarkPost(postId)
        : await engagementService.unbookmarkPost(postId);
      const serverVal = Boolean(res.data?.bookmarked);
      setBookmarked(serverVal);
      onChange?.({ bookmarked: serverVal, bookmarksCount: res.data?.bookmarksCount });
    } catch {
      setBookmarked(prev);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark post'}
      title={bookmarked ? 'Remove bookmark' : 'Save for later'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold transition-all active:scale-95',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
        bookmarked
          ? 'border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-800/70 dark:bg-primary-950/60 dark:text-primary-300'
          : 'border-line bg-surface-muted/60 text-content-secondary hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-300'
      )}
    >
      <Bookmark className={cn('h-3.5 w-3.5', bookmarked ? 'fill-current' : '')} />
      {showLabel && <span>{bookmarked ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
