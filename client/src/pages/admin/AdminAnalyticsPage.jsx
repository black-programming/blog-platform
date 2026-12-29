import { useEffect, useState } from 'react';
import { FileText, Heart, MessageSquare, Users } from 'lucide-react';
import { ErrorMessage } from '@/components/common';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { DashboardLoadingState } from '@/components/dashboard/DashboardLoadingState';
import { TopPostsTable } from '@/components/dashboard/TopPostsTable';
import { adminService } from '@/services/adminService';
import { cn } from '@/utils/format';

const ranges = [
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
  { id: '90d', label: '90d' },
  { id: '12m', label: '12m' },
  { id: 'all', label: 'All' },
];

export function AdminAnalyticsPage() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminService
      .getAnalytics(range)
      .then((res) => {
        if (active) setData(res.data || null);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-content">Platform Analytics</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Real growth and engagement metrics across the entire platform.
          </p>
        </div>
        <div className="flex gap-1.5">
          {ranges.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                range === r.id
                  ? 'gradient-btn'
                  : 'border border-line bg-surface text-content-secondary hover:border-primary-400'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <DashboardLoadingState />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardStatCard label="New Users" value={data.totals?.newUsers ?? 0} icon={Users} accent="primary" />
            <DashboardStatCard label="Published Posts" value={data.totals?.publishedPosts ?? 0} icon={FileText} accent="emerald" />
            <DashboardStatCard label="Comments" value={data.totals?.comments ?? 0} icon={MessageSquare} accent="secondary" />
            <DashboardStatCard label="Likes" value={data.totals?.likes ?? 0} icon={Heart} accent="rose" />
          </div>

          <div className="editorial-card p-5">
            <h3 className="text-base font-bold text-content mb-4">Top categories</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(data.topCategories || []).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface-muted/40 px-4 py-3"
                >
                  <span className="font-semibold text-sm text-content">{c.name}</span>
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-300">
                    {c.postsCount} posts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <TopPostsTable posts={data.topPosts || []} />
        </div>
      ) : null}
    </div>
  );
}
