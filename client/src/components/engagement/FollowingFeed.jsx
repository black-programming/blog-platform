import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import {
  Button,
  EmptyState,
  ErrorMessage,
  Pagination,
  SkeletonLoader,
} from '@/components/common';
import { BlogCard } from '@/components/blog/BlogCard';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';

export function FollowingFeed() {
  const [posts, setPosts] = useState([]);
  const [followingCount, setFollowingCount] = useState(0);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await engagementService.getFollowingFeed({ page, limit: 9 });
      setPosts(res.data?.posts || []);
      setFollowingCount(res.data?.followingCount ?? 0);
      setMeta(res.data?.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load your following feed.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <SkeletonLoader key={n} />
        ))}
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;

  if (followingCount === 0) {
    return (
      <EmptyState
        icon={Users}
        title="You aren’t following anyone yet"
        description="Follow authors whose writing resonates with you to build a personalized reading feed."
        action={
          <Link to={ROUTES.EXPLORE}>
            <Button>Discover authors</Button>
          </Link>
        }
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        title="No published articles from followed authors yet"
        description="Check back soon or discover more writers on Explore."
        action={
          <Link to={ROUTES.EXPLORE}>
            <Button variant="outline">Explore articles</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
      <Pagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        onPageChange={(next) => {
          setPage(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
