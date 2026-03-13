import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth";

export function ProtectedRoute({ roles }) {
  const { isAuthenticated, role, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/unauthorized" replace state={{ from: location.pathname }} />;
  }

  if (location.pathname === "/team-access" && !(user?.role === "admin" && user?.accessLevel === "main")) {
    return <Navigate to="/unauthorized" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
