import { Link } from 'react-router-dom';
import {
  Activity,
  FileText,
  Heart,
  MessageSquare,
  UserPlus,
} from 'lucide-react';
import { DashboardEmptyState } from './DashboardEmptyState';

const typeMeta = {
  POST_PUBLISHED: { icon: FileText, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300' },
  POST_DRAFT: { icon: FileText, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300' },
  LIKE: { icon: Heart, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300' },
  COMMENT: { icon: MessageSquare, color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/60 dark:text-primary-300' },
  FOLLOW: { icon: UserPlus, color: 'text-secondary-600 bg-secondary-50 dark:bg-secondary-950/60 dark:text-secondary-300' },
};

export function RecentActivity({ activities = [] }) {
  return (
    <div className="editorial-card overflow-hidden">
      <div className="border-b border-line px-5 py-4">
        <h3 className="text-base font-bold text-content">Recent activity</h3>
      </div>

      {activities.length === 0 ? (
        <div className="p-5">
          <DashboardEmptyState
            icon={Activity}
            title="No recent activity"
            description="Your posts, likes, comments, and new followers will appear here."
          />
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-color)]">
          {activities.map((item) => {
            const meta = typeMeta[item.type] || typeMeta.COMMENT;
            const Icon = meta.icon;
            return (
              <li key={item.id}>
                <Link
                  to={item.href || '/dashboard'}
                  className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-surface-muted/40"
                >
                  <span
                    className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-content">{item.message}</p>
                    <p className="mt-0.5 text-xs text-content-muted">
                      {new Date(item.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
