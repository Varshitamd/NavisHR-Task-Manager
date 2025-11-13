// src/components/DashboardNavigator.jsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminDashboard from "../paages/AdminDashboard";
import UserDashboard from "../paages/UserDashboard";

export default function DashboardNavigator() {
  const navigate = useNavigate();
  const [role, setRole] = useState(null);

  useEffect(() => {
    try {
      // Try to safely parse role from localStorage
      const storedRoleRaw = localStorage.getItem("currentRole") || localStorage.getItem("role");

      if (!storedRoleRaw) {
        console.warn("⚠️ No role found in localStorage, redirecting to login");
        navigate("/login");
        return;
      }

      let parsedRole;
      try {
        parsedRole = JSON.parse(storedRoleRaw);
      } catch {
        // If not JSON (like 'admin' plain text), use it directly
        parsedRole = storedRoleRaw.replace(/"/g, "");
      }

      console.log("✅ Detected role:", parsedRole);
      setRole(parsedRole);
    } catch (error) {
      console.error("❌ Error reading role from localStorage:", error);
      navigate("/login");
    }
  }, [navigate]);

  // Show loading state while waiting
  if (!role) {
    return <div className="p-6 text-lg text-center text-gray-600">Loading dashboard...</div>;
  }

  // Render based on detected role
  if (role === "admin") {
    return <AdminDashboard />;
  } else if (role === "user") {
    return <UserDashboard />;
  } else {
    // Handle unexpected values
    console.warn("⚠️ Unknown role detected, redirecting to login:", role);
    navigate("/login");
    return null;
  }
}