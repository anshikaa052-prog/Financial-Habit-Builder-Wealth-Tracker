import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-green-600">Loading...</p>
      </div>
    );
  }

  return user?.role === "admin"
    ? <Outlet />
    : <Navigate to="/dashboard" replace />;
};

export default AdminRoute;
