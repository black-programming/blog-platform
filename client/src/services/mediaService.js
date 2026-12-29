import api from './api';

export const mediaService = {
  async listMedia(params = {}) {
    const res = await api.get('/media', { params });
    return res.data;
  },

  async getMediaById(id) {
    const res = await api.get(`/media/${encodeURIComponent(id)}`);
    return res.data;
  },

  async uploadMedia(file, { altText = '', onProgress } = {}) {
    const formData = new FormData();
    formData.append('file', file);
    if (altText) formData.append('altText', altText);

    const res = await api.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (event) => {
        if (!event.total || !onProgress) return;
        const pct = Math.min(100, Math.round((event.loaded * 100) / event.total));
        onProgress(pct);
      },
    });
    return res.data;
  },

  async deleteMedia(id) {
    const res = await api.delete(`/media/${encodeURIComponent(id)}`);
    return res.data;
  },
};
