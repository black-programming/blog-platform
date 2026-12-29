import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Eye,
  FileText,
  Heart,
  MessageSquare,
  PenSquare,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { Badge, ErrorMessage } from '@/components/common';
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard';
import { DashboardLoadingState } from '@/components/dashboard/DashboardLoadingState';
import { adminService } from '@/services/adminService';
import { ROUTES } from '@/constants/routes';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminService
      .getOverview()
      .then((res) => {
        if (active) setData(res.data || null);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load admin overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardLoadingState />;
  if (error) return <ErrorMessage message={error} />;

  const s = data?.stats || {};

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Platform Overview</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Live metrics and moderation snapshots across BlogSphere.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <DashboardStatCard label="Total Users" value={s.totalUsers ?? 0} icon={Users} accent="primary" />
        <DashboardStatCard label="Active Users" value={s.activeUsers ?? 0} icon={UserCheck} accent="emerald" />
        <DashboardStatCard label="Suspended" value={s.suspendedUsers ?? 0} icon={UserX} accent="rose" />
        <DashboardStatCard label="Published Posts" value={s.publishedPosts ?? 0} icon={FileText} accent="secondary" />
        <DashboardStatCard label="Pending Reports" value={s.pendingReports ?? 0} icon={AlertTriangle} accent="amber" />
        <DashboardStatCard label="Draft Posts" value={s.draftPosts ?? 0} icon={PenSquare} accent="amber" />
        <DashboardStatCard label="Comments" value={s.totalComments ?? 0} icon={MessageSquare} accent="secondary" />
        <DashboardStatCard label="Total Likes" value={s.totalLikes ?? 0} icon={Heart} accent="rose" />
        <DashboardStatCard label="Total Views" value={s.totalViews ?? 0} icon={Eye} accent="primary" />
        <DashboardStatCard label="Total Follows" value={s.totalFollows ?? 0} icon={Users} accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="editorial-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="text-base font-bold text-content">Recent registrations</h3>
            <Link to={ROUTES.ADMIN_USERS} className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300">
              Manage users
            </Link>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {(data?.recentUsers || []).map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-content">{u.name}</p>
                  <p className="truncate text-xs text-content-muted">{u.email}</p>
                </div>
                <Badge tone={u.isActive ? 'success' : 'danger'}>
                  {u.isActive ? 'Active' : 'Suspended'}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="editorial-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="text-base font-bold text-content">Recent admin activity</h3>
            <Link to={ROUTES.ADMIN_ACTIVITY} className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300">
              Audit log
            </Link>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {(data?.recentActivity || []).length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-content-muted">No admin actions recorded yet.</p>
            ) : (
              data.recentActivity.map((log) => (
                <div key={log.id} className="px-5 py-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-content truncate">{log.description}</p>
                    <Badge tone="neutral">{log.action}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-content-muted">
                    by {log.admin?.name || 'Admin'} · {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
