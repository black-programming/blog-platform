import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  Eye,
  FileText,
  Heart,
  MessageSquare,
  PenSquare,
  Users,
} from 'lucide-react';
import { Avatar, Button, ErrorMessage } from '@/components/common';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { DashboardLoadingState } from '@/components/dashboard/DashboardLoadingState';
import { RecentPosts } from '@/components/dashboard/RecentPosts';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { dashboardService } from '@/services/dashboardService';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function UserDashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [ovRes, actRes] = await Promise.all([
          dashboardService.getOverview(),
          dashboardService.getRecentActivity({ page: 1, limit: 8 }),
        ]);
        if (!active) return;
        setOverview(ovRes.data || null);
        setActivities(actRes.data?.activities || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardLoadingState />;

  const stats = overview?.stats || {};

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="editorial-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar src={user?.avatar} name={user?.name} size="lg" />
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-extrabold text-content">
              Welcome back, {user?.name?.split(' ')[0] || 'Writer'}
            </h2>
            <p className="mt-0.5 text-sm text-content-secondary">
              Here’s a live summary of your stories and community activity.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link to={ROUTES.DASHBOARD_ANALYTICS}>
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </Button>
          </Link>
          <Link to={ROUTES.DASHBOARD_CREATE}>
            <Button size="sm">
              <PenSquare className="h-4 w-4" />
              New article
            </Button>
          </Link>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <DashboardStatCard
          label="Published"
          value={stats.publishedPosts ?? 0}
          icon={FileText}
          accent="emerald"
        />
        <DashboardStatCard
          label="Drafts"
          value={stats.draftPosts ?? 0}
          icon={PenSquare}
          accent="amber"
        />
        <DashboardStatCard
          label="Total Views"
          value={stats.totalViews ?? 0}
          icon={Eye}
          accent="primary"
        />
        <DashboardStatCard
          label="Likes"
          value={stats.totalLikes ?? 0}
          icon={Heart}
          accent="rose"
        />
        <DashboardStatCard
          label="Comments"
          value={stats.totalComments ?? 0}
          icon={MessageSquare}
          accent="secondary"
        />
        <DashboardStatCard
          label="Followers"
          value={stats.followersCount ?? 0}
          icon={Users}
          accent="primary"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <RecentPosts posts={overview?.recentPosts || []} />

          {overview?.recentFollowers?.length > 0 && (
            <div className="editorial-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-content">Recent followers</h3>
                <Link
                  to={ROUTES.DASHBOARD_FOLLOWERS}
                  className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
                >
                  View all
                </Link>
              </div>
              <div className="flex flex-wrap gap-3">
                {overview.recentFollowers.map((f) => (
                  <Link
                    key={f.id}
                    to={ROUTES.AUTHOR_PROFILE(f.username)}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface-muted/60 py-1 pl-1 pr-3 text-xs font-semibold text-content hover:border-primary-400"
                  >
                    <Avatar src={f.avatar} name={f.name} size="xs" />
                    <span>{f.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <RecentActivity activities={activities} />

          <div className="editorial-card p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                <Bookmark className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-content">
                  {stats.savedBookmarksCount ?? 0} saved articles
                </p>
                <p className="text-xs text-content-muted">
                  {stats.totalBookmarksReceived ?? 0} times your posts were bookmarked
                </p>
              </div>
            </div>
            <Link to={ROUTES.DASHBOARD_BOOKMARKS}>
              <Button variant="ghost" size="sm">
                Open
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
