import { useRole } from "../context/RoleContext"; // ✅ Import hook

const Header = () => {
  const { roles, currentRole, switchRole } = useRole();
  return (
    <div className="flex justify-between items-center px-6 py-4 shadow bg-white">
      <h1 className="text-xl font-bold">Task Manager Dashboard</h1>

      <div className="flex items-center space-x-4">
        {roles.length > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Current Role:</span>
            <select
              value={currentRole}
              onChange={(e) => switchRole(e.target.value)}
              className="border px-2 py-1 rounded bg-gray-100 capitalize"
            >
              {roles.map((role) => (
                <option key={role} value={role} className="capitalize">
                  {role}
                </option>
              ))}
            </select>
          </div>
        )}

        <button  
          onClick={() => {
            localStorage.removeItem("userRole");
            localStorage.removeItem("token");
            localStorage.removeItem("currentRole");
            window.location.href = "/login";
          }}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Header;
