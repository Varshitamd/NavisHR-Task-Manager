import { Navigate, Outlet } from "react-router-dom";

// This function retrieves user and token from localStorage
const getUserData = () => {
  const token = localStorage.getItem("token");
  const roles = JSON.parse(localStorage.getItem("userRole") || "[]");
  return { token, roles };
};

const ProtectedRoute = ({ allowedRoles }) => {
  const { token, roles } = getUserData();

  const hasAccess = token && roles.some(role => allowedRoles.includes(role));

  return hasAccess ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
