import { api } from "../lib/axios";
import {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  UpdateTaskStatusRequest,
  ReassignTaskRequest,
  TaskFilter,
} from "../types";

export const taskService = {
  createTask: async (data: CreateTaskRequest): Promise<Task> => {
    const response = await api.post("/tasks/", data);
    return response.data;
  },

  getTasks: async (filters?: TaskFilter): Promise<{ data: Task[] }> => {
    const response = await api.get("/tasks/", { params: filters });
    return { data: response.data };
  },

  getMyTasks: async (filters?: TaskFilter): Promise<{ data: Task[] }> => {
    const response = await api.get("/tasks/my", { params: filters });
    return { data: response.data };
  },

  getFilteredTasks: async (filters: TaskFilter): Promise<any> => {
    const response = await api.get("/tasks/filter", { params: filters });
    // backend returns { tasks: [...], total, page, page_size, total_pages }
    return {
      data: response.data.tasks,
      total: response.data.total,
      page: response.data.page,
      page_size: response.data.page_size,
      total_pages: response.data.total_pages,
    };
  },

  getTaskById: async (id: string): Promise<Task> => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  updateTask: async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  },

  updateTaskStatus: async (
    id: string,
    data: UpdateTaskStatusRequest,
  ): Promise<Task> => {
    const response = await api.put(`/tasks/${id}/status`, data);
    return response.data;
  },

  reassignTask: async (
    id: string,
    data: ReassignTaskRequest,
  ): Promise<Task> => {
    const response = await api.put(`/tasks/${id}/reassign`, data);
    return response.data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
