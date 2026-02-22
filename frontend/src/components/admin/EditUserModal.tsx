import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { authService } from "../../services/authService";
import { useMutation, useQueryClient } from "react-query";
import { toast } from "react-hot-toast";
import { UpdateUserRequest } from "../../types";
import { useAuth } from "../../contexts/AuthContext";

interface EditUserModalProps {
  user: any;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({
  user,
  onClose,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickRoleChange, setShowQuickRoleChange] = useState(false);
  const [selectedRole, setSelectedRole] = useState(user.role);
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === "admin";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateUserRequest>({
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
    },
  });

  const updateUserMutation = useMutation(
    (data: UpdateUserRequest) => authService.updateUser(user.id, data),
    {
      onSuccess: () => {
        toast.success("User updated successfully");
        queryClient.invalidateQueries("users");
        onSuccess();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || "Failed to update user");
      },
    },
  );

  const changeUserRoleMutation = useMutation(
    (role: string) => authService.changeUserRole(user.id, role),
    {
      onSuccess: (data) => {
        toast.success(`User role changed to ${selectedRole}`);
        queryClient.invalidateQueries("users");
        setShowQuickRoleChange(false);
        onSuccess();
      },
      onError: (error: any) => {
        toast.error(
          error.response?.data?.message || "Failed to change user role",
        );
      },
    },
  );

  const onSubmit = (data: UpdateUserRequest) => {
    setIsLoading(true);
    updateUserMutation.mutate(data, {
      onSettled: () => setIsLoading(false),
    });
  };

  const handleQuickRoleChange = () => {
    if (selectedRole === user.role) {
      toast.error("Please select a different role");
      return;
    }
    changeUserRoleMutation.mutate(selectedRole);
  };

  const handleClose = () => {
    reset();
    setShowQuickRoleChange(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Edit User</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {showQuickRoleChange ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Change role for <strong>{user.name}</strong>
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowQuickRoleChange(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                disabled={changeUserRoleMutation.isLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleQuickRoleChange}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                disabled={changeUserRoleMutation.isLoading}
              >
                {changeUserRoleMutation.isLoading
                  ? "Changing..."
                  : "Change Role"}
              </button>
            </div>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  {...register("name", { required: "Name is required" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter user name"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role *
                </label>
                <div className="flex gap-2 items-center">
                  <select
                    {...register("role", { required: "Role is required" })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Select role</option>
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowQuickRoleChange(true)}
                      className="px-3 py-2 bg-blue-100 text-blue-600 rounded-md hover:bg-blue-200 text-sm font-medium whitespace-nowrap"
                      title="Quick change role"
                    >
                      Quick Change
                    </button>
                  )}
                </div>
                {errors.role && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.role.message}
                  </p>
                )}
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register("is_active")}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  Active Account
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? "Updating..." : "Update User"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
