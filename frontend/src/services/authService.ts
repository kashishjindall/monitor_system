import { api } from "../lib/axios";
import {
  LoginRequest,
  LoginResponse,
  SignupRequest,
  VerifyEmailRequest,
  VerifyOTPRequest,
  User,
  UpdateUserRequest,
  ChangePasswordRequest,
} from "../types";

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  signup: async (data: SignupRequest): Promise<void> => {
    await api.post("/auth/signup", data);
  },

  verifyEmail: async (data: VerifyEmailRequest): Promise<void> => {
    await api.post("/auth/verify-email", data);
  },

  verifyOTP: async (
    data: VerifyOTPRequest,
  ): Promise<{ access_token: string }> => {
    const response = await api.post("/auth/verify-login-otp", data);
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  getUsers: async (filters?: any): Promise<{ data: User[] }> => {
    const response = await api.get("/auth/", { params: filters });
    return { data: response.data };
  },

  getUserById: async (id: string): Promise<User> => {
    const response = await api.get(`/auth/user_id/${id}`);
    return response.data;
  },

  updateUser: async (id: string, data: UpdateUserRequest): Promise<User> => {
    const response = await api.put(`/auth/user_id/${id}`, data);
    return response.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`/auth/user_id/${id}`);
  },

  createUser: async (data: any): Promise<User> => {
    const response = await api.post("/auth/signup", data);
    return response.data;
  },

  changeUserRole: async (id: string, role: string): Promise<User> => {
    const response = await api.patch(`/auth/${id}/role`, { role });
    return response.data;
  },

  changePassword: async (data: any): Promise<void> => {
    // Backend expects old_password, frontend sends current_password
    // Get user ID from context or token - the endpoint requires it in the path
    const token = localStorage.getItem("access_token");
    if (!token) {
      throw new Error("Not authenticated");
    }

    // Decode token to get user ID (you might want to store this in a better way)
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.sub || payload.user_id;

      await api.put(`/auth/change-password/${userId}`, {
        old_password: data.current_password || data.old_password,
        new_password: data.new_password,
      });
    } catch (error) {
      throw new Error("Failed to extract user ID from token");
    }
  },

  toggle2FA: async (
    enable: boolean,
  ): Promise<{ message: string; is_two_fa_enabled: boolean }> => {
    const response = await api.patch("/auth/2fa-toggle", { enable });
    return response.data;
  },

  getGoogleClientId: async (): Promise<{ client_id: string }> => {
    const response = await api.get("/auth/google-client-id");
    return response.data;
  },

  getGithubClientId: async (): Promise<{ client_id: string }> => {
    const response = await api.get("/auth/github-client-id");
    return response.data;
  },

  oauthGoogle: async (idToken: string): Promise<LoginResponse> => {
    const response = await api.post("/auth/oauth/google", {
      code: idToken,
    });
    return response.data;
  },

  oauthGithub: async (code: string): Promise<LoginResponse> => {
    const response = await api.post("/auth/oauth/github", { code });
    return response.data;
  },
};
