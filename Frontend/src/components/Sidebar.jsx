// src/components/Sidebar.jsx
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  LogOut,
  ChevronLeft,
  Menu,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ activeTab, setActiveTab, user }) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ✅ Generate display name dynamically
  const displayName =
    user?.name ||
    (user?.email
      ? user.email.split("@")[0].charAt(0).toUpperCase() +
        user.email.split("@")[0].slice(1)
      : "User");

  return (
    <div
      className={`relative flex flex-col justify-between h-screen font-['Raleway',sans-serif] transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
      style={{
        background:
          "linear-gradient(180deg, #eef3fb 0%, #dde3f5 40%, #cfd8f1 100%)",
        boxShadow: "2px 0 10px rgba(0,0,0,0.05)",
      }}
    >
      {/* ---------- TOP SECTION ---------- */}
      <div>
        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 bg-white border border-gray-200 rounded-full shadow p-1 hover:bg-gray-50 transition"
        >
          {collapsed ? (
            <Menu className="w-4 h-4 text-gray-600" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          )}
        </button>

        {/* Profile */}
        {/* <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-300/40">
          <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-base">
            {displayName.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div>
              <p className="font-semibold text-gray-800">{displayName}</p>
              <p className="text-xs text-gray-500 truncate w-40">{user?.email}</p>
            </div>
          )}
        </div> */}

        {/* Workspace Title */}
        {!collapsed && (
          <p className="px-5 text-xs font-semibold text-gray-400 uppercase tracking-wide mt-4">
            Workspace
          </p>
        )}

        {/* ---------- MENU ---------- */}
        <nav className="mt-2">
          <SidebarButton
            collapsed={collapsed}
            icon={<LayoutDashboard className="w-4 h-4" />}
            label="My Tasks"
            active={activeTab === "my-tasks"}
            onClick={() => setActiveTab("my-tasks")}
          />
          <SidebarButton
            collapsed={collapsed}
            icon={<Users className="w-4 h-4" />}
            label="Team Tasks"
            disabled={user?.role !== "manager"}
            active={activeTab === "team-tasks"}
            onClick={() => setActiveTab("team-tasks")}
          />
          <SidebarButton
            collapsed={collapsed}
            icon={<ClipboardList className="w-4 h-4" />}
            label="Assigned Tasks"
            active={activeTab === "assigned-tasks"}
            onClick={() => setActiveTab("assigned-tasks")}
          />
        </nav>
      </div>

      {/* ---------- LOGOUT (ALWAYS VISIBLE) ---------- */}
      <div
        className={`sticky bottom-0 w-full border-t border-gray-300/40 bg-gradient-to-r from-indigo-50 to-blue-100/70 backdrop-blur-sm ${
          collapsed ? "justify-center" : "pl-5"
        } py-3 flex`}
      >
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium text-sm transition"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}

/* ---------- Sidebar Button Component ---------- */
function SidebarButton({ icon, label, active, onClick, disabled, collapsed }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex items-center gap-3 w-full text-left px-6 py-3 text-sm transition-all ${
        active
          ? "text-indigo-700 font-semibold bg-indigo-100/60"
          : disabled
          ? "text-gray-400 cursor-not-allowed"
          : "hover:bg-indigo-50 text-gray-700"
      }`}
    >
      {active && (
        <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-indigo-600 rounded-r-full"></span>
      )}
      {icon}
      {!collapsed && <span>{label}</span>}
    </button>
  );
}
