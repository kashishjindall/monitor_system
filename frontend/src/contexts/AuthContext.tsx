import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "../types";
import { authService } from "../services/authService";
import toast from "react-hot-toast";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (
    email: string,
    password: string,
    name: string,
    role?: string,
  ) => Promise<void>;
  logout: () => void;
  verifyEmail: (email: string, token: string) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<boolean>;
  refreshUser: () => Promise<void>;
  toggle2FA: (enable: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (token) {
        const currentUser = await authService.getCurrentUser();
        setUser({
          id: currentUser.id,
          email: currentUser.email,
          name: currentUser.name,
          role: currentUser.role as any,
          is_two_fa_enabled: currentUser.is_two_fa_enabled,
          is_verified: currentUser.is_verified,
          created_at: currentUser.created_at,
        });
      }
    } catch (error) {
      localStorage.removeItem("access_token");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.login({ email, password });

      if (response.two_fa_required) {
        return false;
      }

      if (response.access_token && response.user) {
        localStorage.setItem("access_token", response.access_token);
        // Set user directly from login response
        setUser({
          id: response.user.id,
          email: response.user.email,
          name: response.user.name,
          role: response.user.role as any,
          is_two_fa_enabled: false,
          is_verified: true,
          created_at: response.user.created_at,
        });
        toast.success("Login successful");
        return true;
      }

      return false;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Login failed");
      return false;
    }
  };

  const signup = async (
    email: string,
    password: string,
    name: string,
    role?: string,
  ) => {
    try {
      await authService.signup({
        email,
        password,
        name,
        role: role || "employee",
      });
      toast.success(
        "Signup successful! Please check your email to verify your account.",
      );
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Signup failed");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
    toast.success("Logged out successfully");
  };

  const verifyEmail = async (email: string, token: string) => {
    try {
      await authService.verifyEmail({ email, token });
      toast.success("Email verified successfully! You can now login.");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Email verification failed");
      throw error;
    }
  };

  const toggle2FA = async (enable: boolean) => {
    try {
      const response = await authService.toggle2FA(enable);
      toast.success(response.message || "2FA settings updated");
      if (user) {
        setUser({
          ...user,
          is_two_fa_enabled: response.is_two_fa_enabled,
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Failed to update 2FA");
      throw error;
    }
  };

  const verifyOTP = async (email: string, otp: string): Promise<boolean> => {
    try {
      const response = await authService.verifyOTP({
        email,
        otp: otp.trim().toUpperCase(),
      });

      if (response.access_token) {
        localStorage.setItem("access_token", response.access_token);
        await refreshUser();
        toast.success("OTP verified successfully");
        return true;
      }

      return false;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "OTP verification failed");
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    signup,
    logout,
    verifyEmail,
    verifyOTP,
    refreshUser,
    toggle2FA,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
