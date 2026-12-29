import api from './api';

export const authService = {
  async register(payload) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  },

  async verifyEmail(token) {
    const res = await api.post('/auth/verify-email', { token });
    return res.data;
  },

  async resendVerification(email) {
    const res = await api.post('/auth/resend-verification', { email });
    return res.data;
  },

  async login(payload) {
    const res = await api.post('/auth/login', payload);
    return res.data;
  },

  async logout() {
    const res = await api.post('/auth/logout');
    return res.data;
  },

  async logoutAll() {
    const res = await api.post('/auth/logout-all');
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async forgotPassword(email) {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(payload) {
    const res = await api.post('/auth/reset-password', payload);
    return res.data;
  },
};
