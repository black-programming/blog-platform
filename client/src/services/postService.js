import api from './api';

export const postService = {
  async listPublishedPosts(params = {}) {
    const res = await api.get('/posts', { params });
    return res.data;
  },

  async getPostBySlug(slug) {
    const res = await api.get(`/posts/${encodeURIComponent(slug)}`);
    return res.data;
  },

  async getPostByIdForEdit(id) {
    const res = await api.get(`/posts/id/${encodeURIComponent(id)}`);
    return res.data;
  },

  async getMyPosts(params = {}) {
    const res = await api.get('/posts/my-posts', { params });
    return res.data;
  },

  async createPost(payload) {
    const res = await api.post('/posts', payload);
    return res.data;
  },

  async updatePost(id, payload) {
    const res = await api.patch(`/posts/${encodeURIComponent(id)}`, payload);
    return res.data;
  },

  async deletePost(id) {
    const res = await api.delete(`/posts/${encodeURIComponent(id)}`);
    return res.data;
  },

  async publishPost(id) {
    const res = await api.patch(`/posts/${encodeURIComponent(id)}/publish`);
    return res.data;
  },

  async unpublishPost(id) {
    const res = await api.patch(`/posts/${encodeURIComponent(id)}/unpublish`);
    return res.data;
  },

  async uploadCover(file) {
    const formData = new FormData();
    formData.append('cover', file);
    const res = await api.post('/posts/upload-cover', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  async getCategories(search = '') {
    const res = await api.get('/categories', { params: search ? { search } : {} });
    return res.data;
  },

  async getCategoryBySlug(slug, params = {}) {
    const res = await api.get(`/categories/${encodeURIComponent(slug)}`, { params });
    return res.data;
  },

  async getTags(search = '') {
    const res = await api.get('/tags', { params: search ? { search } : {} });
    return res.data;
  },

  async getFeaturedPosts(limit = 3) {
    const res = await api.get('/posts/featured', { params: { limit } });
    return res.data;
  },

  async getTrendingPosts(limit = 4) {
    const res = await api.get('/posts/trending', { params: { limit } });
    return res.data;
  },

  async getPopularPosts(limit = 6) {
    const res = await api.get('/posts/popular', { params: { limit } });
    return res.data;
  },

  async searchPosts(params = {}) {
    const res = await api.get('/posts/search', { params });
    return res.data;
  },

  async getSearchSuggestions(q, limit = 5) {
    const res = await api.get('/posts/search', {
      params: { q, suggest: 'true', limit },
    });
    return res.data;
  },

  async recordPostView(slug) {
    const res = await api.post(`/posts/${encodeURIComponent(slug)}/view`);
    return res.data;
  },
};
