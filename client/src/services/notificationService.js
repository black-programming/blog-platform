import api from './api';

export const notificationService = {
  async listNotifications(params = {}) {
    const res = await api.get('/notifications', { params });
    return res.data;
  },

  async getUnreadCount() {
    const res = await api.get('/notifications/unread-count');
    return res.data;
  },

  async markAsRead(id) {
    const res = await api.patch(`/notifications/${encodeURIComponent(id)}/read`);
    return res.data;
  },

  async markAllAsRead() {
    const res = await api.patch('/notifications/read-all');
    return res.data;
  },

  async deleteNotification(id) {
    const res = await api.delete(`/notifications/${encodeURIComponent(id)}`);
    return res.data;
  },

  async clearAll() {
    const res = await api.delete('/notifications');
    return res.data;
  },

  async getPreferences() {
    const res = await api.get('/notifications/preferences');
    return res.data;
  },

  async updatePreferences(payload) {
    const res = await api.patch('/notifications/preferences', payload);
    return res.data;
  },
};
