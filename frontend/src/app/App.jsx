import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { Helmet } from "react-helmet-async";

import ErrorBoundary from "../components/ui/ErrorBoundary";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import { useSessionBootstrap } from "../features/auth/hooks/useSessionBootstrap";

import LandingPage from "../features/landing/LandingPage";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import ForgotPasswordPage from "../features/auth/ForgotPasswordPage";
import ResetPasswordPage from "../features/auth/ResetPasswordPage";
import VerifyEmailPage from "../features/auth/VerifyEmailPage";

import AppLayout from "./AppLayout";
import DashboardPage from "../features/dashboard/DashboardPage";
import UploadPage from "../features/upload/UploadPage";
import DetectionResultPage from "../features/detection/DetectionResultPage";
import HistoryPage from "../features/history/HistoryPage";
import ProfilePage from "../features/profile/ProfilePage";
import AdminPage from "../features/admin/AdminPage";
import NotFoundPage from "./NotFoundPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppBootstrap({ children }) {
  useSessionBootstrap();
  return children;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Helmet>
        <title>M4HDeepGuard — AI Deepfake Voice & Video Detection</title>
      </Helmet>
      <BrowserRouter>
        <AppBootstrap>
          <ErrorBoundary>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* Authenticated */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/upload" element={<UploadPage />} />
                  <Route path="/analysis/:jobId" element={<DetectionResultPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Admin only */}
              <Route element={<ProtectedRoute adminOnly />}>
                <Route element={<AppLayout />}>
                  <Route path="/admin" element={<AdminPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ErrorBoundary>
        </AppBootstrap>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgb(var(--color-elevated))",
            color: "rgb(var(--color-ink))",
            border: "1px solid rgb(var(--color-border))",
          },
        }}
      />
    </QueryClientProvider>
  );
}
