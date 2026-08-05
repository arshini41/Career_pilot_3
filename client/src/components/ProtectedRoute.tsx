import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowOnboarding?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowOnboarding = false 
}) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <span className="text-gray-400 text-sm">Synchronizing account context...</span>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated users redirected to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Onboarding not completed -> redirect to onboarding
  const isOnboardingDone = profile?.onboarding_completed === true;
  if (!isOnboardingDone && !allowOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  // 3. Onboarding completed -> prevent access to onboarding
  if (isOnboardingDone && allowOnboarding) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
