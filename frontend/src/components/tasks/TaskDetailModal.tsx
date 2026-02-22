import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { Task, Comment } from "../../types";
import { taskService } from "../../services/taskService";
import { commentService } from "../../services/commentService";
import { format } from "date-fns";
import { toast } from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { ReassignTaskModal } from "./ReassignTaskModal";
import {
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  CalendarIcon,
  UserIcon,
  TrashIcon,
  PencilIcon,
  ArrowsRightLeftIcon,
} from "@heroicons/react/24/outline";

interface TaskDetailModalProps {
  taskId: string;
  onClose: () => void;
  onUpdate: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  taskId,
  onClose,
  onUpdate,
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [showReassignModal, setShowReassignModal] = useState(false);
  const canReassign = user?.role === "admin" || user?.role === "manager";

  // Fetch task details
  const { data: task, isLoading: taskLoading } = useQuery(
    ["task", taskId],
    () => taskService.getTaskById(taskId),
  );

  // Fetch comments
  const { data: comments = [], refetch: refetchComments } = useQuery(
    ["comments", taskId],
    () => commentService.getTaskComments(taskId),
    {
      enabled: !!taskId,
    },
  );

  // Create comment mutation
  const createCommentMutation = useMutation(
    () => commentService.createComment(taskId, { content: commentText }),
    {
      onSuccess: () => {
        toast.success("Comment added successfully");
        setCommentText("");
        refetchComments();
      },
      onError: () => {
        toast.error("Failed to add comment");
      },
    },
  );

  // Update comment mutation
  const updateCommentMutation = useMutation(
    (id: string) =>
      commentService.updateComment(taskId, id, { content: editingCommentText }),
    {
      onSuccess: () => {
        toast.success("Comment updated successfully");
        setEditingCommentId(null);
        refetchComments();
      },
      onError: () => {
        toast.error("Failed to update comment");
      },
    },
  );

  // Delete comment mutation
  const deleteCommentMutation = useMutation(
    (id: string) => commentService.deleteComment(taskId, id),
    {
      onSuccess: () => {
        toast.success("Comment deleted successfully");
        refetchComments();
      },
      onError: () => {
        toast.error("Failed to delete comment");
      },
    },
  );

  // Update task status mutation
  const updateStatusMutation = useMutation(
    (status: string) =>
      taskService.updateTaskStatus(taskId, { status: status as any }),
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

  const handleAddComment = () => {
    if (!commentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }
    createCommentMutation.mutate();
  };

  const handleUpdateComment = (id: string) => {
    if (!editingCommentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }
    updateCommentMutation.mutate(id);
  };

  const handleStatusChange = (newStatus: string) => {
    updateStatusMutation.mutate(newStatus);
  };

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

  if (taskLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-2xl w-full p-6">
          <p className="text-red-600">Task not found</p>
          <button
            onClick={onClose}
            className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{task.title}</h2>
            <p className="text-gray-600 mt-2">{task.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Task Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Status
              </label>
              <div className="mt-1">
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className={`w-full px-3 py-2 rounded-md border ${getStatusColor(task.status)} cursor-pointer`}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Priority
              </label>
              <div
                className={`mt-1 px-3 py-2 rounded-md ${getPriorityColor(task.priority)} inline-block`}
              >
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Assigned To
              </label>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-gray-900">
                  {task.assigned_to_id || "Unassigned"}
                </p>
                {canReassign && (
                  <button
                    onClick={() => setShowReassignModal(true)}
                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    title="Reassign task"
                  >
                    <ArrowsRightLeftIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Due Date
              </label>
              <p className="mt-1 text-gray-900 flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                {task.due_date
                  ? format(new Date(task.due_date), "MMM dd, yyyy")
                  : "No due date"}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Created By
              </label>
              <p className="mt-1 text-gray-900">{task.created_by_id}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Created At
              </label>
              <p className="mt-1 text-gray-900">
                {format(new Date(task.created_at), "MMM dd, yyyy HH:mm")}
              </p>
            </div>
          </div>

          <hr />

          {/* Comments Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Comments
            </h3>

            {/* Add Comment */}
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                rows={3}
              />
              <button
                onClick={handleAddComment}
                disabled={createCommentMutation.isLoading}
                className="mt-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
              >
                {createCommentMutation.isLoading ? "Adding..." : "Add Comment"}
              </button>
            </div>

            {/* Comments List */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  No comments yet
                </p>
              ) : (
                comments.map((comment: Comment) => (
                  <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-gray-900">
                          {comment.user?.name || "Unknown User"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(
                            new Date(comment.created_at),
                            "MMM dd, yyyy HH:mm",
                          )}
                        </p>
                      </div>
                      {user?.id === comment.user_id && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingCommentId(comment.id);
                              setEditingCommentText(comment.content);
                            }}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm("Delete this comment?")) {
                                deleteCommentMutation.mutate(comment.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {editingCommentId === comment.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={editingCommentText}
                          onChange={(e) =>
                            setEditingCommentText(e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateComment(comment.id)}
                            disabled={updateCommentMutation.isLoading}
                            className="bg-primary-600 text-white px-3 py-1 rounded text-sm hover:bg-primary-700 disabled:opacity-50"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingCommentId(null)}
                            className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-700">{comment.content}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reassign Task Modal */}
      {showReassignModal && task && (
        <ReassignTaskModal
          taskId={String(task.id)}
          currentAssigneeId={task.assigned_to_id as number}
          onClose={() => setShowReassignModal(false)}
          onSuccess={() => {
            onUpdate();
          }}
        />
      )}
    </div>
  );
};
