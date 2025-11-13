// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { getUser, setUser as saveUserToStorage, clearUser } from "../api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [token, setToken] = useState(null);

  // Load user and token from localStorage on app load
  useEffect(() => {
    const storedUser = getUser();
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      setUserState(storedUser);
      setToken(storedToken);
    }
  }, []);

  // Login function
  const login = (userData, token) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", token);
    localStorage.setItem("role", JSON.stringify(userData.roles || userData.role || [])); // Add this line
    setUserState(userData);
    setToken(token);
  };


  // Logout function
  const logout = () => {
    clearUser();
    setUserState(null);
    setToken(null);
    localStorage.clear(); // ✅ clears currentRole, roles, etc.
  };

  // Check if user has a specific role
  const hasRole = (role) => {
    if (!user?.roles) return false;
    return Array.isArray(user.roles)
      ? user.roles.includes(role)
      : user.roles === role;
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook for easy usage
export function useAuth() {
  return useContext(AuthContext);
}
