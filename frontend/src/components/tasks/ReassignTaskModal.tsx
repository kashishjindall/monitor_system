import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { taskService } from "../../services/taskService";
import { authService } from "../../services/authService";
import { toast } from "react-hot-toast";

interface ReassignTaskModalProps {
  taskId: string;
  currentAssigneeId?: number;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReassignTaskModal: React.FC<ReassignTaskModalProps> = ({
  taskId,
  currentAssigneeId,
  onClose,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [selectedUserId, setSelectedUserId] = useState<string>("");

  // Fetch all users for selection
  const { data: usersResponse, isLoading: usersLoading } = useQuery(
    ["users-for-reassign"],
    () => authService.getUsers({}),
    {
      select: (response) => response.data || [],
    },
  );

  const users = usersResponse || [];

  // Reassign task mutation
  const reassignMutation = useMutation(
    () =>
      taskService.reassignTask(taskId, {
        assigned_to_id: parseInt(selectedUserId),
      }),
    {
      onSuccess: () => {
        toast.success("Task reassigned successfully");
        queryClient.invalidateQueries("tasks");
        queryClient.invalidateQueries("myTasks");
        queryClient.invalidateQueries(["task", taskId]);
        onSuccess();
        onClose();
      },
      onError: (error: any) => {
        toast.error(
          error?.response?.data?.message || "Failed to reassign task",
        );
      },
    },
  );

  const handleReassign = () => {
    if (!selectedUserId) {
      toast.error("Please select a user");
      return;
    }

    if (currentAssigneeId && parseInt(selectedUserId) === currentAssigneeId) {
      toast.error("Task is already assigned to this user");
      return;
    }

    reassignMutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Reassign Task</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign to *
            </label>
            {usersLoading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
            ) : (
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Select a user...</option>
                {users.map((user: any) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                    {currentAssigneeId === user.id ? " (Current)" : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              disabled={reassignMutation.isLoading}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReassign}
              className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
              disabled={reassignMutation.isLoading || !selectedUserId}
            >
              {reassignMutation.isLoading ? "Reassigning..." : "Reassign"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
