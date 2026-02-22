import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";
import toast from "react-hot-toast";

export const OAuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get("code");
        const error = searchParams.get("error");

        if (error) {
          toast.error(`OAuth error: ${error}`);
          navigate("/login");
          return;
        }

        if (!code) {
          toast.error("No authorization code received");
          navigate("/login");
          return;
        }

        // Determine which provider based on current URL
        const currentPath = window.location.pathname;
        let response;

        if (currentPath.includes("google")) {
          // For Google, we use the authorization code flow
          // Send the code to backend to exchange for token
          response = await authService.oauthGoogle(code);
        } else if (currentPath.includes("github")) {
          // For GitHub, send the code to backend
          response = await authService.oauthGithub(code);
        } else {
          toast.error("Unknown OAuth provider");
          navigate("/login");
          return;
        }

        if (response.access_token) {
          localStorage.setItem("access_token", response.access_token);
          await refreshUser();
          toast.success("Login successful");
          navigate("/dashboard");
        } else {
          toast.error("Failed to authenticate");
          navigate("/login");
        }
      } catch (error: any) {
        console.error("OAuth callback error:", error);
        toast.error(error.response?.data?.detail || "Authentication failed");
        navigate("/login");
      } finally {
        setIsProcessing(false);
      }
    };

    handleCallback();
  }, [searchParams, navigate, refreshUser]);

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing authentication...</p>
        </div>
      </div>
    );
  }

  return null;
};
