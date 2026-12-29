import api from './api';

export const commentService = {
  async getPostComments(postId, params = {}) {
    const res = await api.get(`/posts/${encodeURIComponent(postId)}/comments`, { params });
    return res.data;
  },

  async createComment(postId, content) {
    const res = await api.post(`/posts/${encodeURIComponent(postId)}/comments`, { content });
    return res.data;
  },

  async createReply(commentId, content) {
    const res = await api.post(`/comments/${encodeURIComponent(commentId)}/replies`, { content });
    return res.data;
  },

  async updateComment(commentId, content) {
    const res = await api.patch(`/comments/${encodeURIComponent(commentId)}`, { content });
    return res.data;
  },

  async deleteComment(commentId) {
    const res = await api.delete(`/comments/${encodeURIComponent(commentId)}`);
    return res.data;
  },
};
