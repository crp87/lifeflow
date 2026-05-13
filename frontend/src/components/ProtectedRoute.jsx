import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ roles, children }) {
  const { token, user, loading } = useAuth();

  if (loading) {
    return <div className="container py-5 text-center">Loading...</div>;
  }

  if (!token || !user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to={roles?.[0] ? `/dashboard/${roles[0].toLowerCase()}` : "/"} replace />;
  }

  return children ?? <Outlet />;
}

