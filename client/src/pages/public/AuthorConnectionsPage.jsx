import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  ErrorMessage,
  LoadingSpinner,
  PageContainer,
  Pagination,
} from '@/components/common';
import { FollowerList } from '@/components/engagement/FollowerList';
import { profileService } from '@/services/profileService';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';

export function AuthorConnectionsPage({ mode = 'followers' }) {
  const { username } = useParams();
  const [author, setAuthor] = useState(null);
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const profRes = await profileService.getPublicProfile(username);
        const profile = profRes.data?.profile;
        if (!profile?.id) throw new Error('Author not found.');
        if (active) setAuthor(profile);

        const listRes =
          mode === 'following'
            ? await engagementService.getFollowing(profile.id, { page, limit: 20 })
            : await engagementService.getFollowers(profile.id, { page, limit: 20 });

        if (!active) return;
        setUsers(listRes.data?.users || []);
        setMeta(listRes.data?.meta || { page: 1, totalPages: 1 });
      } catch (err) {
        if (active) setError(err.message || 'Unable to load connections.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [username, mode, page]);

  const title = mode === 'following' ? 'Following' : 'Followers';

  return (
    <PageContainer size="narrow" className="py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: 'Home', to: ROUTES.HOME },
          { label: `@${username}`, to: ROUTES.AUTHOR_PROFILE(username) },
          { label: title },
        ]}
      />

      <div className="mt-4 mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-content sm:text-3xl">
            {author?.name ? `${author.name} · ${title}` : title}
          </h1>
          <p className="mt-1 text-sm text-content-muted">@{username}</p>
        </div>
        <Link to={ROUTES.AUTHOR_PROFILE(username)}>
          <Button variant="outline" size="sm">
            Back to profile
          </Button>
        </Link>
      </div>

      {error && <ErrorMessage message={error} className="mb-4" />}
      {loading ? (
        <LoadingSpinner label={`Loading ${title.toLowerCase()}...`} />
      ) : (
        <>
          <FollowerList
            users={users}
            emptyTitle={mode === 'following' ? 'Not following anyone yet' : 'No followers yet'}
          />
          <Pagination
            className="mt-8"
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(next) => setPage(next)}
          />
        </>
      )}
    </PageContainer>
  );
}
