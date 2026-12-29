import { useEffect, useState } from 'react';
import { ErrorMessage, LoadingSpinner, Pagination } from '@/components/common';
import { FollowerList } from '@/components/engagement/FollowerList';
import { useAuth } from '@/hooks/useAuth';
import { engagementService } from '@/services/engagementService';

export function DashboardConnectionsPage({ mode = 'followers' }) {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const res =
          mode === 'following'
            ? await engagementService.getFollowing(user.id, { page, limit: 20 })
            : await engagementService.getFollowers(user.id, { page, limit: 20 });
        if (!active) return;
        setUsers(res.data?.users || []);
        setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
      } catch (err) {
        if (active) setError(err.message || 'Unable to load connections.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id, mode, page]);

  const title = mode === 'following' ? 'Following' : 'Followers';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">
          {title} ({meta.total})
        </h2>
        <p className="mt-1 text-sm text-content-secondary">
          {mode === 'following'
            ? 'Authors you currently follow across BlogSphere.'
            : 'Readers and writers who follow your profile.'}
        </p>
      </div>

      {error && <ErrorMessage message={error} />}
      {loading ? (
        <LoadingSpinner label={`Loading ${title.toLowerCase()}...`} />
      ) : (
        <>
          <FollowerList
            users={users}
            emptyTitle={
              mode === 'following'
                ? 'You are not following anyone yet'
                : 'No followers yet'
            }
          />
          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(next) => setPage(next)}
          />
        </>
      )}
    </div>
  );
}
