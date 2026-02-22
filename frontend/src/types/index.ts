export interface User {
  id: number | string;
  email: string;
  name: string;
  role: "admin" | "manager" | "employee";
  is_two_fa_enabled?: boolean;
  is_verified?: boolean;
  is_active?: boolean;
  last_login?: string;
  login_attempts?: number;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token?: string;
  token_type?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    role: string;
    created_at: string;
  };
  two_fa_required?: boolean;
  message?: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  role?: string;
}

export interface VerifyEmailRequest {
  email: string;
  token: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: string;
  is_active?: boolean;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface Task {
  id: number | string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "blocked";
  priority: "low" | "medium" | "high";
  assigned_to_id: number | string;
  created_by_id: number | string;
  created_at: string;
  due_date?: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  assigned_to_email: string;
  due_date?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  assigned_to_email?: string;
  due_date?: string;
}

export interface UpdateTaskStatusRequest {
  status: "pending" | "in_progress" | "completed" | "blocked";
}

export interface ReassignTaskRequest {
  assigned_to_id: number;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface CreateCommentRequest {
  content: string;
}

export interface UpdateCommentRequest {
  content: string;
}

export interface TaskFilter {
  status?: "pending" | "in_progress" | "completed" | "all";
  assigned_to?: string;
  priority?: "low" | "medium" | "high";
  created_by?: string;
  search?: string;
}

export interface ActivityLog {
  id: number | string;
  actor_id: number | string;
  action: string;
  entity_type: string;
  entity_id: number | string;
  description?: string;
  created_at: string;
  user_name?: string;
}

export interface TasksPerUserReport {
  user_id: number | string;
  email: string;
  total_tasks: number;
}

export interface TasksPerStatusReport {
  status: string;
  total_tasks: number;
}

export interface WorkloadReport {
  user_id: number | string;
  email: string;
  open_tasks: number;
  completed_tasks: number;
}

export interface ChatRequest {
  question: string;
}

export interface ChatResponse {
  answer: string;
}
