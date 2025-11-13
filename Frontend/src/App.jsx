import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./paages/Login.jsx";
import Signup from "./paages/Signup.jsx";
import Topbar from "./components/Topbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import UserDashboardShell from "./paages/UserDashboardShell.jsx"; // ✅ New unified dashboard layout

export default function App() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    const path = window.location.pathname;

    // Clear session on root path
    if (path === "/") {
      localStorage.removeItem("userRole");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("currentRole");
      localStorage.removeItem("userid");
    }

    // ✅ Load user role from localStorage
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
    console.log("Role from localStorage:", storedRole);
  }, []);

  return (
    <div className="flex h-screen font-['Raleway',sans-serif]">
      <div className="flex-1 flex flex-col">
        {/* ✅ Show Topbar only if user is logged in */}
        {role && <Topbar />}

        <main className="flex-1 overflow-y-auto bg-gray-50">
          <Routes>
            {/* ✅ PUBLIC ROUTES */}
            <Route element={<PublicRoute />}>
              <Route path="/" element={<Navigate to={role ? "/dashboard" : "/login"} replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Route>

            {/* ✅ MAIN DASHBOARD (for all users including admins) */}
            <Route element={<ProtectedRoute allowedRoles={["user", "admin"]} />}>
              <Route path="/dashboard" element={<UserDashboardShell />} />
            </Route>

            {/* ✅ CATCH-ALL */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
