import React, { useState } from "react";
import { useQuery } from "react-query";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { taskService } from "../../services/taskService";
import { TaskCard } from "../../components/tasks/TaskCard";
import { TaskDetailModal } from "../../components/tasks/TaskDetailModal";
import { format } from "date-fns";

export const MyTasksPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const {
    data: tasks,
    isLoading,
    refetch,
  } = useQuery(
    ["my-tasks", { search, status: statusFilter }],
    () =>
      taskService.getMyTasks({
        search,
        status: statusFilter === "all" ? undefined : (statusFilter as any),
      }),
    {
      select: (response) => response.data,
    },
  );
  console.log(tasks);
  const filteredTasks =
    tasks?.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;
      return matchesSearch && matchesStatus;
    }) || [];

  const getTaskStats = () => {
    const stats = {
      total: tasks?.length || 0,
      pending: tasks?.filter((t) => t.status === "pending").length || 0,
      inProgress: tasks?.filter((t) => t.status === "in_progress").length || 0,
      completed: tasks?.filter((t) => t.status === "completed").length || 0,
      overdue:
        tasks?.filter((t) => {
          if (!t.due_date) return false;
          return new Date(t.due_date) < new Date() && t.status !== "completed";
        }).length || 0,
    };
    console.log(stats);
    return stats;
  };

  const stats = getTaskStats();
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">My Tasks</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-gray-900">
              {stats.total}
            </div>
            <div className="text-sm text-gray-500">Total Tasks</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-yellow-600">
              {stats.pending}
            </div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-blue-600">
              {stats.inProgress}
            </div>
            <div className="text-sm text-gray-500">In Progress</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-green-600">
              {stats.completed}
            </div>
            <div className="text-sm text-gray-500">Completed</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-red-600">
              {stats.overdue}
            </div>
            <div className="text-sm text-gray-500">Overdue</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search my tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No tasks found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks
            .sort((a, b) => {
              // Sort by priority and due date
              const priorityOrder = { high: 3, medium: 2, low: 1 };
              const priorityDiff =
                priorityOrder[b.priority] - priorityOrder[a.priority];
              if (priorityDiff !== 0) return priorityDiff;

              // Then by due date (earliest first)
              if (!a.due_date) return 1;
              if (!b.due_date) return -1;
              return (
                new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
              );
            })
            .map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdate={refetch}
                onViewDetails={setSelectedTaskId}
              />
            ))}
        </div>
      )}

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={refetch}
        />
      )}
    </div>
  );
};
