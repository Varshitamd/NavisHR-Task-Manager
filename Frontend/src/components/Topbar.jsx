// src/components/Topbar.jsx
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const displayName =
    user?.name ||
    user?.email?.split("@")[0]?.replace(/\./g, " ")?.replace(/^\w/, c => c.toUpperCase()) ||
    "User";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <header
      className="sticky top-0 z-30 w-full border-b backdrop-blur-md"
      style={{
        background:
          "linear-gradient(90deg, rgba(238,243,251,0.95) 0%, rgba(220,227,247,0.93) 50%, rgba(207,216,241,0.9) 100%)",
        fontFamily: "Raleway, sans-serif",
      }}
    >
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Title */}
        <h1 className="text-lg font-semibold tracking-tight text-blue-600">
          Task Manager Dashboard
        </h1>

        {/* Right: user name + logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-white/70">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-semibold">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <span className="text-sm text-gray-700 font-medium">{displayName}</span>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors shadow-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
