import { useEffect, useState } from 'react';
import { MessageCircle, Share2 } from 'lucide-react';
import { Button } from '@/components/common';
import { LikeButton } from './LikeButton';
import { BookmarkButton } from './BookmarkButton';
import { engagementService } from '@/services/engagementService';

export function EngagementBar({ postId, initialLikes = 0, commentsCount = 0 }) {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [bookmarked, setBookmarked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!postId) return undefined;
    let active = true;
    Promise.all([
      engagementService.getLikeStatus(postId),
      engagementService.getBookmarkStatus(postId),
    ])
      .then(([likeRes, bmRes]) => {
        if (!active) return;
        setLiked(Boolean(likeRes.data?.liked));
        setLikesCount(likeRes.data?.likesCount ?? initialLikes);
        setBookmarked(Boolean(bmRes.data?.bookmarked));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [postId, initialLikes]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <LikeButton
        key={`like-${loaded}`}
        postId={postId}
        initialLiked={liked}
        initialCount={likesCount}
        onChange={({ liked: l, likesCount: c }) => {
          setLiked(l);
          setLikesCount(c);
        }}
      />
      <a
        href="#comments-heading"
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted/60 px-3.5 py-1.5 text-sm font-semibold text-content-secondary hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-300"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>{commentsCount}</span>
      </a>
      <BookmarkButton
        key={`bm-${loaded}`}
        postId={postId}
        initialBookmarked={bookmarked}
        showLabel
        onChange={({ bookmarked: b }) => setBookmarked(b)}
      />
      <Button variant="ghost" size="sm" onClick={handleShare}>
        <Share2 className="h-4 w-4" />
        <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
      </Button>
    </div>
  );
}
