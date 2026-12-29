import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { NotificationContext } from './notification-context';
import { useAuth } from '@/hooks/useAuth';
import { getAccessToken } from '@/services/api';
import { notificationService } from '@/services/notificationService';

function getSocketBaseUrl() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
  try {
    return new URL(apiUrl).origin;
  } catch {
    return 'http://localhost:5000';
  }
}

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async (params = { page: 1, limit: 15 }) => {
    if (!isAuthenticated) return null;
    setLoading(true);
    try {
      const res = await notificationService.listNotifications(params);
      const list = res.data?.notifications || [];
      if ((params.page || 1) === 1) {
        setNotifications(list);
      } else {
        setNotifications((prev) => [...prev, ...list]);
      }
      if (typeof res.data?.unreadCount === 'number') {
        setUnreadCount(res.data.unreadCount);
      }
      return res.data;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await notificationService.getUnreadCount();
      setUnreadCount(res.data?.unreadCount ?? 0);
    } catch {
      // Ignore transient network errors
    }
  }, [isAuthenticated]);

  const markAsRead = useCallback(async (id) => {
    const res = await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
    );
    if (typeof res.data?.unreadCount === 'number') {
      setUnreadCount(res.data.unreadCount);
    } else {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }, []);

  const deleteNotification = useCallback(async (id) => {
    const res = await notificationService.deleteNotification(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (typeof res.data?.unreadCount === 'number') {
      setUnreadCount(res.data.unreadCount);
    }
  }, []);

  const clearAll = useCallback(async () => {
    await notificationService.clearAll();
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  // Load initial count & connect Socket.IO when authenticated
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setNotifications([]);
      setUnreadCount(0);
      return undefined;
    }

    fetchUnreadCount();

    const token = getAccessToken();
    if (!token) return undefined;

    const socket = io(getSocketBaseUrl(), {
      auth: { token },
      withCredentials: true,
      reconnectionAttempts: 5,
    });

    const handleNew = (item) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.id === item.id)) return prev;
        return [item, ...prev];
      });
    };

    const handleCount = ({ unreadCount: count }) => {
      if (typeof count === 'number') setUnreadCount(count);
    };

    socket.on('notification:new', handleNew);
    socket.on('notification:unread_count', handleCount);

    return () => {
      socket.off('notification:new', handleNew);
      socket.off('notification:unread_count', handleCount);
      socket.disconnect();
    };
  }, [isAuthenticated, user?.id, fetchUnreadCount]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
