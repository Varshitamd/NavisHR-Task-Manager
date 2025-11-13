import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const token = localStorage.getItem("token");
  const roles = JSON.parse(localStorage.getItem("userRole") || "[]");

  if (token) {
    if (roles.includes("admin")) {
      return <Navigate to="/dashboard" replace />;
    } else if (roles.includes("user")) {
      return <Navigate to="/user-dashboard" replace />;
    }
  }

  return <Outlet />;
};

export default PublicRoute;
