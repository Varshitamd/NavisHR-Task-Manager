// RoleContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const RoleContext = createContext({
  roles: [],
  currentRole: null,
  switchRole: () => {},
});

export const RoleProvider = ({ children }) => {
  const { user } = useAuth() || {};
  const [roles, setRoles] = useState([]);
  const [currentRole, setCurrentRole] = useState("user");

  useEffect(() => {
    try {
      let actualUserRoles = [];

      if (user?.roles) {
        actualUserRoles = Array.isArray(user.roles)
          ? user.roles
          : [user.roles];
      } else {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        actualUserRoles = storedUser?.roles || [];
      }

      const hasAdminAccess = actualUserRoles.includes("admin");
      const roleArray = hasAdminAccess ? ["admin", "user"] : ["user"];
      setRoles(roleArray);
      localStorage.setItem("userRole", JSON.stringify(roleArray));

      const storedCurrentRole = localStorage.getItem("currentRole");
      const defaultRole =
        storedCurrentRole && roleArray.includes(storedCurrentRole)
          ? storedCurrentRole
          : hasAdminAccess
          ? "admin"
          : "user";

      setCurrentRole(defaultRole);
      localStorage.setItem("currentRole", defaultRole);
    } catch (error) {
      console.error("Error setting up roles:", error);
      setRoles(["user"]);
      setCurrentRole("user");
      localStorage.setItem("userRole", JSON.stringify(["user"]));
      localStorage.setItem("currentRole", "user");
    }
  }, [user]);

  const switchRole = (newRole) => {
    const originalRoles = user?.roles || [];
    const hasAdminAccess = Array.isArray(originalRoles)
      ? originalRoles.includes("admin")
      : originalRoles === "admin";

    if (newRole === "admin" && !hasAdminAccess) {
      console.warn("Unauthorized attempt to switch to admin role");
      return;
    }

    if (roles.includes(newRole)) {
      setCurrentRole(newRole);
      localStorage.setItem("currentRole", newRole);
      window.location.reload(); // reflect in UI
    }
  };

  return (
    <RoleContext.Provider value={{ roles, currentRole, switchRole }}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
};
