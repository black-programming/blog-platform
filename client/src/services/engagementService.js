import api from './api';

export const engagementService = {
  // Likes
  async likePost(postId) {
    const res = await api.post(`/posts/${encodeURIComponent(postId)}/like`);
    return res.data;
  },
  async unlikePost(postId) {
    const res = await api.delete(`/posts/${encodeURIComponent(postId)}/like`);
    return res.data;
  },
  async getLikeStatus(postId) {
    const res = await api.get(`/posts/${encodeURIComponent(postId)}/like-status`);
    return res.data;
  },

  // Bookmarks
  async bookmarkPost(postId) {
    const res = await api.post(`/posts/${encodeURIComponent(postId)}/bookmark`);
    return res.data;
  },
  async unbookmarkPost(postId) {
    const res = await api.delete(`/posts/${encodeURIComponent(postId)}/bookmark`);
    return res.data;
  },
  async getBookmarkStatus(postId) {
    const res = await api.get(`/posts/${encodeURIComponent(postId)}/bookmark-status`);
    return res.data;
  },
  async getMyBookmarks(params = {}) {
    const res = await api.get('/users/me/bookmarks', { params });
    return res.data;
  },

  // Following
  async followUser(userId) {
    const res = await api.post(`/users/${encodeURIComponent(userId)}/follow`);
    return res.data;
  },
  async unfollowUser(userId) {
    const res = await api.delete(`/users/${encodeURIComponent(userId)}/follow`);
    return res.data;
  },
  async getFollowStatus(userId) {
    const res = await api.get(`/users/${encodeURIComponent(userId)}/follow-status`);
    return res.data;
  },
  async getFollowers(userId, params = {}) {
    const res = await api.get(`/users/${encodeURIComponent(userId)}/followers`, { params });
    return res.data;
  },
  async getFollowing(userId, params = {}) {
    const res = await api.get(`/users/${encodeURIComponent(userId)}/following`, { params });
    return res.data;
  },

  // Following Feed
  async getFollowingFeed(params = {}) {
    const res = await api.get('/posts/following', { params });
    return res.data;
  },
};
