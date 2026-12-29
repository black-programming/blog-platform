import api from './api';

export const adminService = {
  async getOverview() {
    const res = await api.get('/admin/overview');
    return res.data;
  },

  async listUsers(params = {}) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  async getUserDetail(id) {
    const res = await api.get(`/admin/users/${encodeURIComponent(id)}`);
    return res.data;
  },

  async updateUserStatus(id, isActive) {
    const res = await api.patch(`/admin/users/${encodeURIComponent(id)}/status`, { isActive });
    return res.data;
  },

  async updateUserRole(id, role) {
    const res = await api.patch(`/admin/users/${encodeURIComponent(id)}/role`, { role });
    return res.data;
  },

  async listPosts(params = {}) {
    const res = await api.get('/admin/posts', { params });
    return res.data;
  },

  async moderatePost(id, action) {
    const res = await api.patch(`/admin/posts/${encodeURIComponent(id)}/moderate`, { action });
    return res.data;
  },

  async listComments(params = {}) {
    const res = await api.get('/admin/comments', { params });
    return res.data;
  },

  async moderateComment(id, action) {
    const res = await api.patch(`/admin/comments/${encodeURIComponent(id)}/moderate`, { action });
    return res.data;
  },

  async listCategories(params = {}) {
    const res = await api.get('/admin/categories', { params });
    return res.data;
  },

  async createCategory(payload) {
    const res = await api.post('/admin/categories', payload);
    return res.data;
  },

  async updateCategory(id, payload) {
    const res = await api.patch(`/admin/categories/${encodeURIComponent(id)}`, payload);
    return res.data;
  },

  async deleteCategory(id) {
    const res = await api.delete(`/admin/categories/${encodeURIComponent(id)}`);
    return res.data;
  },

  async listReports(params = {}) {
    const res = await api.get('/admin/reports', { params });
    return res.data;
  },

  async reviewReport(id, payload) {
    const res = await api.patch(`/admin/reports/${encodeURIComponent(id)}`, payload);
    return res.data;
  },

  async submitReport(payload) {
    const res = await api.post('/reports', payload);
    return res.data;
  },

  async getAnalytics(range = '30d') {
    const res = await api.get('/admin/analytics', { params: { range } });
    return res.data;
  },

  async listActivity(params = {}) {
    const res = await api.get('/admin/activity', { params });
    return res.data;
  },

  async getSettings() {
    const res = await api.get('/admin/settings');
    return res.data;
  },

  async updateSettings(payload) {
    const res = await api.patch('/admin/settings', payload);
    return res.data;
  },
};
