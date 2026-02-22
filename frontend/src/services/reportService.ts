import { api } from "../lib/axios";
import {
  TasksPerUserReport,
  TasksPerStatusReport,
  WorkloadReport,
} from "../types";

export const reportService = {
  getTasksPerUser: async (): Promise<{ data: TasksPerUserReport[] }> => {
    const response = await api.get("/reports/tasks-per-user");
    return { data: response.data };
  },

  getTasksPerStatus: async (): Promise<{ data: TasksPerStatusReport[] }> => {
    const response = await api.get("/reports/tasks-per-status");
    return { data: response.data };
  },

  getWorkload: async (): Promise<{ data: WorkloadReport[] }> => {
    const response = await api.get("/reports/workload");
    return { data: response.data };
  },

  downloadPDF: async (): Promise<Blob> => {
    const response = await api.get("/reports/pdf", {
      responseType: "blob",
    });
    return response.data;
  },
};
