import api from './api';

export const dashboardService = {
  async getOverview() {
    const res = await api.get('/dashboard/overview');
    return res.data;
  },

  async getRecentActivity(params = {}) {
    const res = await api.get('/dashboard/recent-activity', { params });
    return res.data;
  },

  async getAnalytics(range = '30d') {
    const res = await api.get('/dashboard/analytics', { params: { range } });
    return res.data;
  },

  async getTopPosts(limit = 6) {
    const res = await api.get('/dashboard/top-posts', { params: { limit } });
    return res.data;
  },

  async getEngagementSummary() {
    const res = await api.get('/dashboard/engagement');
    return res.data;
  },
};
