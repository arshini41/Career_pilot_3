import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./components/AppLayout";

// Import Pages
import { LandingPage } from "./pages/LandingPage";
import { AuthPage } from "./pages/AuthPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { InterviewSetupPage } from "./pages/InterviewSetupPage";
import { LiveInterviewPage } from "./pages/LiveInterviewPage";
import { FinalReportPage } from "./pages/FinalReportPage";
import { InterviewHistoryPage } from "./pages/InterviewHistoryPage";
import { StudyPlanPage } from "./pages/StudyPlanPage";
import { ProfileSettingsPage } from "./pages/ProfileSettingsPage";

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          {/* Onboarding Wizard (requires auth but blocks if onboarding is already completed) */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute allowOnboarding={true}>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Application Portal (renders inside Sidebar/Navbar framing) */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/interview/new" element={<InterviewSetupPage />} />
            <Route path="/interview/:id" element={<LiveInterviewPage />} />
            <Route path="/interview/:id/result" element={<FinalReportPage />} />
            <Route path="/history" element={<InterviewHistoryPage />} />
            <Route path="/study-plan" element={<StudyPlanPage />} />
            <Route path="/profile" element={<ProfileSettingsPage />} />
          </Route>

          {/* Fallback Catch-all Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
