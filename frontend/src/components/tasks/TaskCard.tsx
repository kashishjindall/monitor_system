import React from "react";
import { format } from "date-fns";
import { Task } from "../../types";
import { taskService } from "../../services/taskService";
import { useMutation, useQueryClient } from "react-query";
import { toast } from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import {
  CalendarIcon,
  UserIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

interface TaskCardProps {
  task: Task;
  onUpdate: () => void;
  onViewDetails?: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onUpdate,
  onViewDetails,
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canDelete = user?.role === "admin" || user?.role === "manager";

  const updateStatusMutation = useMutation(
    (status: string) =>
      taskService.updateTaskStatus(String(task.id), { status: status as any }),
    {
      onSuccess: () => {
        toast.success("Task status updated");
        queryClient.invalidateQueries("tasks");
        onUpdate();
      },
      onError: () => {
        toast.error("Failed to update task status");
      },
    },
  );

  const deleteTaskMutation = useMutation(
    () => taskService.deleteTask(String(task.id)),
    {
      onSuccess: () => {
        toast.success("Task deleted");
        queryClient.invalidateQueries("tasks");
        onUpdate();
      },
      onError: () => {
        toast.error("Failed to delete task");
      },
    },
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "blocked":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-orange-100 text-orange-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleStatusChange = (newStatus: string) => {
    updateStatusMutation.mutate(newStatus);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteTaskMutation.mutate();
    }
  };

  return (
    <div
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => onViewDetails?.(String(task.id))}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
          {task.title}
        </h3>
        <div className="flex gap-2">
          <span
            className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(task.priority)}`}
          >
            {task.priority}
          </span>
          {canDelete && (
            <button
              onClick={handleDelete}
              className="text-red-500 hover:text-red-700"
              disabled={deleteTaskMutation.isLoading}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <p className="text-gray-600 mb-4 line-clamp-3">{task.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        <span
          className={`px-2 py-1 text-xs rounded-full ${getStatusColor(task.status)}`}
        >
          {task.status.replace("_", " ")}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <UserIcon className="h-4 w-4" />
          <span>Assigned to: {task.assigned_to_id || "Unassigned"}</span>
        </div>

        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4" />
          <span>
            Due:{" "}
            {task.due_date
              ? format(new Date(task.due_date), "MMM dd, yyyy")
              : "No due date"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ClockIcon className="h-4 w-4" />
          <span>
            Created: {format(new Date(task.created_at), "MMM dd, yyyy")}
          </span>
        </div>
      </div>

      {/* Status Actions */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex gap-2">
          {task.status !== "completed" && task.status !== "blocked" && (
            <button
              onClick={() => handleStatusChange("completed")}
              className="flex-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
              disabled={updateStatusMutation.isLoading}
            >
              Complete
            </button>
          )}

          {task.status === "pending" && (
            <button
              onClick={() => handleStatusChange("in_progress")}
              className="flex-1 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
              disabled={updateStatusMutation.isLoading}
            >
              Start
            </button>
          )}

          {task.status === "in_progress" && (
            <>
              <button
                onClick={() => handleStatusChange("pending")}
                className="flex-1 bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700"
                disabled={updateStatusMutation.isLoading}
              >
                Pause
              </button>
              <button
                onClick={() => handleStatusChange("blocked")}
                className="flex-1 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                disabled={updateStatusMutation.isLoading}
              >
                Block
              </button>
            </>
          )}

          {task.status === "blocked" && (
            <button
              onClick={() => handleStatusChange("in_progress")}
              className="flex-1 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
              disabled={updateStatusMutation.isLoading}
            >
              Unblock
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
