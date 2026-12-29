import { Bookmark, Eye, Heart, MessageCircle, TrendingUp } from 'lucide-react';
import { DashboardStatCard } from './DashboardStatCard';

export function EngagementSummary({ engagement }) {
  if (!engagement) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <DashboardStatCard label="Total Views" value={engagement.totalViews} icon={Eye} accent="primary" />
      <DashboardStatCard label="Likes" value={engagement.totalLikes} icon={Heart} accent="rose" />
      <DashboardStatCard label="Comments" value={engagement.totalComments} icon={MessageCircle} accent="secondary" />
      <DashboardStatCard label="Bookmarks" value={engagement.totalBookmarks} icon={Bookmark} accent="amber" />
      <DashboardStatCard
        label="Engagement Rate"
        value={engagement.engagementRate !== null ? `${engagement.engagementRate}%` : '—'}
        subtext={engagement.engagementRate !== null ? 'Interactions / views' : 'Needs view data'}
        icon={TrendingUp}
        accent="emerald"
      />
    </div>
  );
}
