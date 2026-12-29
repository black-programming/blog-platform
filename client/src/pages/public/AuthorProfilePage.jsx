import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UserX } from 'lucide-react';
import {
  Breadcrumb,
  Button,
  EmptyState,
  PageContainer,
} from '@/components/common';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileSkeleton } from '@/components/profile/ProfileSkeleton';
import { UserStats } from '@/components/profile/UserStats';
import { FollowButton } from '@/components/engagement/FollowButton';
import { profileService } from '@/services/profileService';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/format';

export function AuthorProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const res = await profileService.getPublicProfile(username);
        if (!active) return;
        const payload = res.data;
        setData(payload);
        setFollowersCount(payload?.stats?.followers ?? 0);

        if (payload?.profile?.id) {
          engagementService
            .getFollowStatus(payload.profile.id)
            .then((fRes) => {
              if (!active) return;
              setIsFollowing(Boolean(fRes.data?.following));
              if (typeof fRes.data?.followersCount === 'number') {
                setFollowersCount(fRes.data.followersCount);
              }
            })
            .catch(() => {});
        }
      } catch (err) {
        if (active) setError(err.message || 'Author profile not found.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [username]);

  return (
    <PageContainer size="narrow" className="py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Authors' },
          { label: `@${username}` },
        ]}
      />

      <div className="mt-6 space-y-6">
        {loading ? (
          <ProfileSkeleton />
        ) : error || !data?.profile ? (
          <EmptyState
            icon={UserX}
            title="Author not found"
            description={error || 'This profile does not exist or is no longer active.'}
            action={
              <Link to={ROUTES.EXPLORE}>
                <Button>Explore articles</Button>
              </Link>
            }
          />
        ) : (
          <>
            <ProfileHeader
              user={data.profile}
              action={
                <FollowButton
                  targetUserId={data.profile.id}
                  initialFollowing={isFollowing}
                  onChange={({ following, followersCount: nextCount }) => {
                    setIsFollowing(following);
                    if (typeof nextCount === 'number') setFollowersCount(nextCount);
                  }}
                />
              }
            />

            <UserStats
              username={data.profile.username}
              stats={{
                publishedPosts: data.stats?.publishedPosts ?? 0,
                followers: followersCount,
                following: data.stats?.following ?? 0,
              }}
            />

            <section className="pt-2">
              <h2 className="text-xl font-bold text-content mb-4">
                Published articles ({data.stats?.publishedPosts ?? 0})
              </h2>

              {!data.posts || data.posts.length === 0 ? (
                <EmptyState
                  title="No published articles yet"
                  description={`${data.profile.name} hasn’t published any articles yet.`}
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.posts.map((post) => (
                    <Link
                      key={post.id}
                      to={ROUTES.BLOG_DETAIL(post.slug)}
                      className="editorial-card p-5 flex flex-col"
                    >
                      <h3 className="text-base font-bold text-content line-clamp-2">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-1.5 text-sm text-content-secondary line-clamp-2">
                          {post.excerpt}
                        </p>
                      )}
                      <p className="mt-auto pt-3 text-xs text-content-muted">
                        {formatDate(post.publishedAt)}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </PageContainer>
  );
}
