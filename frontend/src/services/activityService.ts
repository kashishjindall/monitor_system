import { api } from '../lib/axios';
import { ActivityLog } from '../types';

export const activityService = {
  getActivities: async (params?: { search?: string; action?: string; page?: number }): Promise<{ data: ActivityLog[] }> => {
    const response = await api.get('/activities/', { params });
    return { data: response.data };
  },

  getTaskActivities: async (taskId: string): Promise<ActivityLog[]> => {
    const response = await api.get(`/activities/task/${taskId}`);
    return response.data;
  },

  getUserActivities: async (userId: string): Promise<ActivityLog[]> => {
    const response = await api.get(`/activities/user/${userId}`);
    return response.data;
  },
};
