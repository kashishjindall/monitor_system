import { api } from '../lib/axios';
import {
  Comment,
  CreateCommentRequest,
  UpdateCommentRequest,
} from '../types';

export const commentService = {
  createComment: async (taskId: string, data: CreateCommentRequest): Promise<Comment> => {
    const response = await api.post(`/tasks/${taskId}/comments`, data);
    return response.data;
  },

  getTaskComments: async (taskId: string): Promise<Comment[]> => {
    const response = await api.get(`/tasks/${taskId}/comments`);
    return response.data;
  },

  updateComment: async (taskId: string, commentId: string, data: UpdateCommentRequest): Promise<Comment> => {
    const response = await api.put(`/tasks/${taskId}/comments/${commentId}`, data);
    return response.data;
  },

  deleteComment: async (taskId: string, commentId: string): Promise<void> => {
    await api.delete(`/tasks/${taskId}/comments/${commentId}`);
  },
};
