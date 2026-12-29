import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Settings, Trash2 } from 'lucide-react';
import {
  Avatar,
  Button,
  ConfirmDialog,
  EmptyState,
  LoadingSpinner,
} from '@/components/common';
import { useNotifications } from '@/hooks/useNotifications';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/format';

function getGroupLabel(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (target.getTime() === today.getTime()) return 'Today';
  if (target.getTime() === yesterday.getTime()) return 'Yesterday';
  return 'Earlier';
}

function getHref(n) {
  if (n.type === 'FOLLOW' && n.actor?.username) {
    return ROUTES.AUTHOR_PROFILE(n.actor.username);
  }
  if (n.post?.slug && n.post.status === 'PUBLISHED') {
    const base = ROUTES.BLOG_DETAIL(n.post.slug);
    return n.type === 'COMMENT' || n.type === 'REPLY' ? `${base}#comments-heading` : base;
  }
  return null;
}

export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [clearOpen, setClearOpen] = useState(false);

  const load = useCallback(
    async (targetPage = 1) => {
      const data = await fetchNotifications({ page: targetPage, limit: 15, filter });
      if (data?.meta) {
        setPage(data.meta.page);
        setTotalPages(data.meta.totalPages);
      }
    },
    [fetchNotifications, filter]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const grouped = useMemo(() => {
    const groups = { Today: [], Yesterday: [], Earlier: [] };
    notifications.forEach((n) => {
      groups[getGroupLabel(n.createdAt)].push(n);
    });
    return groups;
  }, [notifications]);

  const handleOpen = async (n) => {
    if (!n.isRead) await markAsRead(n.id).catch(() => {});
    const href = getHref(n);
    if (href) navigate(href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-content">Notifications</h2>
          <p className="mt-1 text-sm text-content-secondary">
            {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={ROUTES.DASHBOARD_SETTINGS_NOTIFICATIONS}>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
              Preferences
            </Button>
          </Link>
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setClearOpen(true)}>
              <Trash2 className="h-4 w-4 text-rose-500" />
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'unread', 'read'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all',
              filter === f
                ? 'gradient-btn'
                : 'border border-line bg-surface-muted/60 text-content-secondary hover:border-primary-400 hover:text-content'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && notifications.length === 0 ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Likes, comments, replies, and new followers will appear here in real time."
        />
      ) : (
        <div className="space-y-6">
          {['Today', 'Yesterday', 'Earlier'].map((groupName) => {
            const list = grouped[groupName];
            if (!list || list.length === 0) return null;
            return (
              <section key={groupName} className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-content-muted">
                  {groupName}
                </h3>
                <div className="space-y-2">
                  {list.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'editorial-card flex items-start gap-3.5 p-4 transition-colors',
                        !n.isRead ? 'border-primary-300/60 bg-primary-50/40 dark:bg-primary-950/20' : ''
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpen(n)}
                        className="flex flex-1 items-start gap-3.5 text-left min-w-0"
                      >
                        <Avatar
                          src={n.actor?.avatar}
                          name={n.actor?.name || 'BlogSphere'}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-content">{n.message}</p>
                          <p className="mt-1 text-xs text-content-muted">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {!n.isRead && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Mark as read"
                            aria-label="Mark as read"
                            onClick={() => markAsRead(n.id)}
                          >
                            <Check className="h-4 w-4 text-primary-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete notification"
                          aria-label="Delete notification"
                          onClick={() => deleteNotification(n.id)}
                          className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          {page < totalPages && (
            <div className="pt-2 text-center">
              <Button variant="outline" size="sm" loading={loading} onClick={() => load(page + 1)}>
                Load more
              </Button>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={clearAll}
        title="Clear all notifications?"
        message="This will permanently remove all of your notifications."
        confirmLabel="Clear all"
        danger
      />
    </div>
  );
}
