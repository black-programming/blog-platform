import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Avatar } from '@/components/common';
import { useNotifications } from '@/hooks/useNotifications';
import { ROUTES } from '@/constants/routes';

function getNotificationHref(n) {
  if (n.type === 'FOLLOW' && n.actor?.username) {
    return ROUTES.AUTHOR_PROFILE(n.actor.username);
  }
  if (n.post?.slug && n.post.status === 'PUBLISHED') {
    const base = ROUTES.BLOG_DETAIL(n.post.slug);
    return n.type === 'COMMENT' || n.type === 'REPLY' ? `${base}#comments-heading` : base;
  }
  return ROUTES.DASHBOARD_NOTIFICATIONS;
}

export function NotificationBell() {
  const { notifications, unreadCount, fetchNotifications, markAsRead, markAllAsRead } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      fetchNotifications({ page: 1, limit: 6 });
    }
  };

  const handleItemClick = async (item) => {
    if (!item.isRead) {
      await markAsRead(item.id).catch(() => {});
    }
    setOpen(false);
    navigate(getNotificationHref(item));
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-content-secondary transition-colors hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-300"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-80 sm:w-96 overflow-hidden rounded-2xl glass-strong shadow-elevated border border-line"
          role="menu"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h3 className="text-sm font-bold text-content">Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-color)]">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-content-muted">
                You’re all caught up!
              </p>
            ) : (
              notifications.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/60 ${
                    !item.isRead ? 'bg-primary-50/40 dark:bg-primary-950/25' : ''
                  }`}
                >
                  <Avatar
                    src={item.actor?.avatar}
                    name={item.actor?.name || 'BlogSphere'}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed text-content">{item.message}</p>
                    <p className="mt-1 text-[11px] text-content-muted">
                      {new Date(item.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {!item.isRead && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600" />
                  )}
                </button>
              ))
            )}
          </div>

          <div className="border-t border-line p-2.5 text-center">
            <Link
              to={ROUTES.DASHBOARD_NOTIFICATIONS}
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
