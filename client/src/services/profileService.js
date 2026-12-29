import api from './api';

export const profileService = {
  async getMyProfile() {
    const res = await api.get('/users/me');
    return res.data;
  },

  async updateMyProfile(payload) {
    const res = await api.patch('/users/me', payload);
    return res.data;
  },

  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await api.post('/users/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  async removeAvatar() {
    const res = await api.delete('/users/me/avatar');
    return res.data;
  },

  async checkUsername(username) {
    const res = await api.get(`/users/check-username/${encodeURIComponent(username)}`);
    return res.data;
  },

  async getPublicProfile(username) {
    const res = await api.get(`/users/${encodeURIComponent(username)}`);
    return res.data;
  },

  async getPopularAuthors(limit = 4) {
    const res = await api.get('/users/popular-authors', { params: { limit } });
    return res.data;
  },
};
