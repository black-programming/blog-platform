import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { ErrorMessage } from '@/components/common';
import { DashboardLoadingState } from '@/components/dashboard/DashboardLoadingState';
import { EngagementSummary } from '@/components/dashboard/EngagementSummary';
import { AnalyticsChart } from '@/components/dashboard/AnalyticsChart';
import { TopPostsTable } from '@/components/dashboard/TopPostsTable';
import { dashboardService } from '@/services/dashboardService';
import { cn } from '@/utils/format';

const ranges = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
];

export function AnalyticsPage() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const res = await dashboardService.getAnalytics(range);
        if (active) setData(res.data || null);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load analytics.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-content">Analytics</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Real engagement metrics for your published BlogSphere content.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ranges.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                range === r.id
                  ? 'gradient-btn'
                  : 'border border-line bg-surface text-content-secondary hover:border-primary-400 hover:text-content'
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
          <EngagementSummary engagement={data.engagement} />

          <div className="grid gap-6 lg:grid-cols-2">
            <AnalyticsChart
              title="Likes over time"
              subtitle={`Range: ${ranges.find((r) => r.id === range)?.label}`}
              data={data.timeline}
              dataKey="likes"
              barClassName="bg-rose-500 dark:bg-rose-400"
            />
            <AnalyticsChart
              title="Comments over time"
              subtitle={`Range: ${ranges.find((r) => r.id === range)?.label}`}
              data={data.timeline}
              dataKey="comments"
              barClassName="bg-primary-600 dark:bg-primary-400"
            />
          </div>

          {!data.hasHistoricalViews && (
            <div className="flex items-start gap-2.5 rounded-control border border-line bg-surface-muted/50 px-4 py-3 text-xs text-content-secondary">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
              <p>
                Post views are currently tracked as accurate aggregate totals per article rather
                than per-day snapshots, so no synthetic daily view chart is fabricated.
              </p>
            </div>
          )}

          <TopPostsTable posts={data.topPosts || []} />
        </div>
      ) : null}
    </div>
  );
}
