// src/pages/UserDashboard.jsx
import { useState, useEffect } from "react";
import {
  fetchMyTasks,
  fetchAllUsers,
  updateTaskStatus as apiUpdateTaskStatus,
} from "../api";
import { useAuth } from "../context/AuthContext";

export default function UserDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  async function loadData() {
    setLoading(true);
    try {
      const [taskData, userData] = await Promise.all([
        fetchMyTasks(),
        fetchAllUsers(),
      ]);

      const myTasks = (taskData || []).filter(
        (t) =>
          user?.email &&
          t.assignTo?.toLowerCase() === user.email.toLowerCase()
      );

      setTasks(normalize(myTasks));
      setUsers(userData || []);
    } catch (e) {
      console.error("User dashboard load error:", e);
    } finally {
      setLoading(false);
    }
  }

  function normalize(list) {
    return list.map((t) => ({
      id: t.id || t.uuid,
      taskName: t.taskName || t.title || "",
      // taskDetails: t.taskDesc || t.description || "",
      assignedBy: t.assignedBy || t.assignedByPerson || "",
      startDate: t.startDate || t.dateOfAssignment || "",
      endDate: t.endDate || t.deadline || "",
      priority: t.priority || "Medium",
      status: (t.status || "todo").toLowerCase(),
    }));
  }

  function getUserName(email) {
    return users.find((u) => u.email === email)?.name || email;
  }

  function priorityColor(p) {
    if (p === "High") return "bg-red-100 text-red-700";
    if (p === "Low") return "bg-blue-100 text-blue-700";
    return "bg-yellow-100 text-yellow-700";
  }

  function statusColor(s) {
    switch (s) {
      case "todo":
        return "bg-blue-100 text-blue-700";
      case "in-progress":
        return "bg-yellow-100 text-yellow-700";
      case "pending":
        return "bg-red-100 text-red-700";
      case "completed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  async function handleStatus(id, next) {
    if (next === "completed") {
      alert("You cannot mark a task as Completed. Only Admin can update this.");
      return;
    }

    // optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: next } : t))
    );

    try {
      await apiUpdateTaskStatus(id, next);
    } catch (e) {
      console.error("Status update failed", e);
      loadData();
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-lg">
        Loading...
      </div>
    );
  }

  // ✅ Summary Cards Counts
  const totals = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    pending: tasks.filter((t) => t.status === "pending").length,
    progress: tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };

  return (
    <div className="p-8">

      {/* ✅ DASHBOARD HEADER */}
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tasks</h1>
      <p className="text-gray-600 mb-8">Welcome, {user?.email}</p>

      {/* ✅ STATS CARDS */}
      <div className="grid grid-cols-5 gap-6 mb-10">
        <Card label="Total Tasks" value={totals.total} color="purple" />
        <Card label="Todo" value={totals.todo} color="blue" />
        <Card label="In Progress" value={totals.progress} color="yellow" />
        <Card label="Pending" value={totals.pending} color="red" />
        <Card label="Completed" value={totals.completed} color="green" />
      </div>

      {/* ✅ TABLE */}
      <div className="bg-white shadow rounded-xl overflow-x-auto">
        <table className="min-w-full table-fixed">
          <thead className="bg-gray-100 text-gray-700 text-sm">
            <tr>
              <th className="px-4 py-3 w-20">ID</th>
              <th className="px-4 py-3 w-60">Task Name</th>
              {/* <th className="px-4 py-3 w-72">Task Details</th> */}
              <th className="px-4 py-3 w-72">Assigned By</th>
              <th className="px-4 py-3 w-40">Start Date</th>
              <th className="px-4 py-3 w-40">End Date</th>
              <th className="px-4 py-3 w-36">Priority</th>
              <th className="px-4 py-3 w-40">Status</th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {tasks.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-6 text-center text-gray-500">
                  No tasks assigned to you
                </td>
              </tr>
            ) : (
              tasks.map((t) => (
                <tr key={t.id} className="border-b hover:bg-gray-50">

                  {/* ID */}
                  <td className="px-4 py-3 text-gray-800 font-mono">
                    {String(t.id).slice(0, 6)}
                  </td>

                  {/* Task Name */}
                  <td className="px-4 py-3">{t.taskName}</td>

                  {/* Task Details */}
                  {/* <td className="px-4 py-3 whitespace-pre-wrap">{t.taskDetails}</td> */}

                  {/* Assigned By */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold">
                        {getUserName(t.assignedBy).charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium">{getUserName(t.assignedBy)}</div>
                        <div className="text-xs text-gray-500">{t.assignedBy}</div>
                      </div>
                    </div>
                  </td>

                  {/* Dates */}
                  <td className="px-4 py-3">{t.startDate || "—"}</td>
                  <td className="px-4 py-3">{t.endDate || "—"}</td>

                  {/* Priority */}
                  <td className="px-4 py-3">
                    <span
                      className={`px-3 py-1 text-xs rounded-full ${priorityColor(
                        t.priority
                      )}`}
                    >
                      {t.priority}
                    </span>
                  </td>

                  {/* ✅ STATUS DROPDOWN (with completed disabled) */}
                  <td className="px-4 py-3">
                    <select
                      value={t.status}
                      onChange={(e) => handleStatus(t.id, e.target.value)}
                      className={`px-3 py-1 rounded-md text-sm border ${statusColor(
                        t.status
                      )}`}
                    >
                      <option value="todo">Todo</option>
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>

                      {/* ✅ Completed option visible but blocked */}
                      <option value="completed">Completed</option>
                    </select>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ✅ STAT CARD COMPONENT */
function Card({ label, value, color }) {
  const styles = {
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
    green: "bg-green-100 text-green-700",
  };

  return (
    <div className={`p-5 rounded-xl shadow-sm ${styles[color]}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}
