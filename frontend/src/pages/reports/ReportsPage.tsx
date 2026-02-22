import React, { useState } from "react";
import { useQuery } from "react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { reportService } from "../../services/reportService";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { format } from "date-fns";

export const ReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState("30"); // days (for future use)

  const { data: tasksPerUser, isLoading: loadingUser } = useQuery(
    ["reports-tasks-per-user"],
    () => reportService.getTasksPerUser(),
    {
      select: (response) => response.data,
    },
  );

  const { data: tasksPerStatus, isLoading: loadingStatus } = useQuery(
    ["reports-tasks-per-status"],
    () => reportService.getTasksPerStatus(),
    {
      select: (response) => response.data,
    },
  );

  const { data: workload, isLoading: loadingWorkload } = useQuery(
    ["reports-workload"],
    () => reportService.getWorkload(),
    {
      select: (response) => response.data,
    },
  );

  const downloadPDF = async () => {
    try {
      const response = await reportService.downloadPDF();
      const blob = new Blob([response], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `task-report-${format(new Date(), "yyyy-MM-dd")}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to download PDF:", error);
    }
  };

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

  const isLoading = loadingUser || loadingStatus || loadingWorkload;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>

        <button
          onClick={downloadPDF}
          className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 flex items-center gap-2"
        >
          <ArrowDownTrayIcon className="h-5 w-5" />
          Download PDF
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tasks Per User */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Tasks Per User
            </h2>
            <div className="h-80">
              <BarChart data={tasksPerUser || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="email" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total_tasks" fill="#3B82F6" name="Total Tasks" />
              </BarChart>
            </div>
          </div>

          {/* Tasks Per Status */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Task Status Distribution
            </h2>
            <div className="h-80">
              <PieChart>
                <Pie
                  data={tasksPerStatus || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ status, total_tasks }) =>
                    `${status}: ${total_tasks}`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total_tasks"
                  nameKey="status"
                >
                  {(tasksPerStatus || []).map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          </div>

          {/* Workload Analysis */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Workload Analysis
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Open Tasks
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completed Tasks
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completion Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {workload?.map((user) => {
                    const total = user.open_tasks + user.completed_tasks;
                    const rate =
                      total > 0 ? (user.completed_tasks / total) * 100 : 0;
                    return (
                      <tr key={user.user_id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.open_tasks}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.completed_tasks}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{
                                  width: `${rate}%`,
                                }}
                              ></div>
                            </div>
                            <span className="text-xs">{Math.round(rate)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Total Tasks
              </h3>
              <div className="text-3xl font-bold text-primary-600">
                {workload?.reduce(
                  (sum, user) => sum + user.open_tasks + user.completed_tasks,
                  0,
                ) || 0}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Completion Rate
              </h3>
              <div className="text-3xl font-bold text-green-600">
                {workload && workload.length > 0
                  ? (() => {
                      const totalCompleted = workload.reduce(
                        (sum, user) => sum + user.completed_tasks,
                        0,
                      );
                      const total = workload.reduce(
                        (sum, user) =>
                          sum + user.open_tasks + user.completed_tasks,
                        0,
                      );
                      return total > 0
                        ? Math.round((totalCompleted / total) * 100)
                        : 0;
                    })()
                  : 0}
                %
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Active Users
              </h3>
              <div className="text-3xl font-bold text-blue-600">
                {workload?.length || 0}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
