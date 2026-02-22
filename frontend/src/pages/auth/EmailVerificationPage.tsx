import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

export const EmailVerificationPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [manualToken, setManualToken] = useState("");
  const [email, setEmail] = useState("");
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  useEffect(() => {
    const token = searchParams.get("token");
    const emailParam = location.state?.email || searchParams.get("email");

    if (emailParam) {
      setEmail(emailParam);
    }

    if (token) {
      handleVerification(token, emailParam || "");
    } else {
      // No token in URL — show manual verification form so user can enter the code
      setIsVerified(false);
    }
  }, [searchParams, location.state]);

  const handleVerification = async (token: string, emailAddr: string) => {
    setIsLoading(true);
    try {
      await verifyEmail(emailAddr, token);
      setIsVerified(true);
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (error) {
      setIsVerified(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualToken.trim()) {
      toast.error("Please enter the verification token");
      return;
    }
    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }
    await handleVerification(manualToken, email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              Verifying your email...
            </h2>
            <p className="text-gray-600">
              Please wait while we verify your email address.
            </p>
          </div>
        ) : isVerified === true ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-green-100 p-3">
                <svg
                  className="h-8 w-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-green-600">
              Email Verified!
            </h2>
            <p className="text-gray-600">
              Your email has been successfully verified. You will be redirected
              to the login page shortly.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Go to Login
            </button>
          </div>
        ) : isVerified === false ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-red-100 p-3">
                <svg
                  className="h-8 w-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-red-600">
              Verification Failed
            </h2>
            <p className="text-gray-600 mb-6">
              {manualToken || searchParams.get("token")
                ? "The verification link is invalid or has expired. Please try again with a new token."
                : "No verification token provided. Please check your email for the verification link or enter it manually below."}
            </p>

            {/* Manual verification form */}
            <form
              onSubmit={handleManualVerification}
              className="space-y-4 mt-6"
            >
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 text-left mb-1"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label
                  htmlFor="token"
                  className="block text-sm font-medium text-gray-700 text-left mb-1"
                >
                  Verification Token
                </label>
                <input
                  type="text"
                  id="token"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Enter token from email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
              >
                Verify Email
              </button>
            </form>

            <div className="space-y-2 mt-4">
              <button
                onClick={() => navigate("/signup")}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Sign Up Again
              </button>
              <div>
                <button
                  onClick={() => navigate("/login")}
                  className="text-primary-600 hover:text-primary-500 text-sm font-medium"
                >
                  Back to Login
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
