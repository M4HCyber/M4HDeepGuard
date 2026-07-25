import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../../../store/authStore";
import { AICoreLoader } from "../../../app/AICoreLoader";

export function ProtectedRoute({ adminOnly = false }) {
  const { isAuthenticated, isInitializing, user } = useAuthStore();
  const location = useLocation();

  if (isInitializing) {
    return <AICoreLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
