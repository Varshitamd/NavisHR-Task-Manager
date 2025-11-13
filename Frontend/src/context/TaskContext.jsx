// ✅ src/context/TaskContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";

const TaskContext = createContext();

export function TaskProvider({ children }) {
  const { user, token: authToken } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [userList, setUserList] = useState([]);
  const [toast, setToast] = useState(null);

  const API = "http://localhost:3001/api";
  // ✅ Use token from AuthContext instead of localStorage for reactivity
  const token = authToken || localStorage.getItem("token");
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  /* ------------------------------------------------------------
     ✅ FETCH ALL TASKS (User gets their related tasks)
  ------------------------------------------------------------ */
  const loadTasks = async () => {
    if (!user?.email) return;

    try {
      const endpoint =
        user.role === "admin"
          ? `${API}/task/all`
          : `${API}/task/all`;

      const res = await axios.get(endpoint, { headers: authHeader });
      const all = res.data || [];

      const related =
        user.role === "admin"
          ? all
          : all.filter(
              (t) =>
                t.assignTo?.toLowerCase() === user.email.toLowerCase() ||
                t.assignedBy?.toLowerCase() === user.email.toLowerCase()
            );

      const mapped = related.map((t) => ({
        id: t.uuid,
        uuid: t.uuid,
        taskName: t.taskName,
        taskDesc: t.taskDesc,
        assignTo: t.assignTo,
        assignedBy: t.assignedBy,
        startDate: t.startDate,
        endDate: t.endDate,
        status: t.status,
        priority: t.priority,
        remarks: t.remarks || '',
        attachments: t.attachments || [],
      }));

      setTasks(mapped);
    } catch (err) {
      console.error("❌ Error fetching tasks:", err.response?.data || err);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [user]);

  /* ------------------------------------------------------------
     ✅ FETCH ALL USERS
  ------------------------------------------------------------ */
  const loadUsers = async () => {
    try {
      console.log("📥 Loading users with token:", !!token);
      const res = await axios.get(`${API}/auth/all`, { headers: authHeader });
      console.log("✅ Users loaded:", res.data);
      setUserList(res.data || []);
    } catch (err) {
      console.error("❌ Failed to load users:", err.response?.data || err);
      console.error("Error status:", err.response?.status);
    }
  };

  useEffect(() => {
    if (token) {
      loadUsers();
    }
  }, [token]);

  /* ------------------------------------------------------------
     ✅ CREATE TASK (with assignedBy + instant UI)
  ------------------------------------------------------------ */
  const addTask = async (formData) => {
    try {
      if (user?.email && !formData.has("assignedBy")) {
        formData.append("assignedBy", user.email);
      }

      const res = await axios.post(`${API}/task/create-with-files`, formData, {
        headers: {
          ...authHeader,
          "Content-Type": "multipart/form-data",
        },
      });

      const created = res.data;
      if (created) setTasks((prev) => [...prev, created]);

      await loadTasks();
      showToast("✅ Task created successfully!", "success");
    } catch (err) {
      console.error("❌ Create task failed:", err.response?.data || err);
      showToast("❌ Failed to create task!", "error");
    }
  };

  /* ------------------------------------------------------------
     ✅ UPDATE FULL TASK (without assignedBy - it should never change)
  ------------------------------------------------------------ */
  const updateTask = async (id, task) => {
    try {
      // Use uuid if provided, otherwise use id
      const taskId = task.uuid || id;
      
      const payload = {
        taskName: task.taskName,
        taskDesc: task.taskDesc,
        assignTo: task.assignTo,
        startDate: task.startDate,
        endDate: task.endDate,
        status: task.status,
        priority: task.priority,
        remarks: task.remarks || "",
      };

      console.log("📡 Sending update request:", { taskId, payload });
      const response = await axios.put(`${API}/task/${taskId}`, payload, { headers: authHeader });
      
      if (response.data.success === false) {
        showToast(`❌ ${response.data.message}`, "error");
        return false;
      }

      await loadTasks();
      showToast("📝 Task updated successfully!", "info");
      return true;
    } catch (err) {
      console.error("❌ Update task failed:", err.response?.data || err);
      const errorMsg = err.response?.data?.message || "Failed to update task!";
      showToast(`❌ ${errorMsg}`, "error");
      return false;
    }
  };

  /* ------------------------------------------------------------
     ✅ UPDATE STATUS ONLY
  ------------------------------------------------------------ */
  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${API}/task/${id}/status`,
        { status },
        { headers: authHeader }
      );
      await loadTasks();
      showToast("🔄 Task status updated!", "info");
    } catch (err) {
      console.error("❌ Status update failed:", err.response?.data || err);
      showToast("❌ Failed to update status!", "error");
    }
  };

  /* ------------------------------------------------------------
     ✅ DELETE TASK
  ------------------------------------------------------------ */
  const deleteTask = async (id) => {
    try {
      const response = await axios.delete(`${API}/task/${id}`, { headers: authHeader });
      
      if (response.data.success === false) {
        showToast(`❌ ${response.data.message}`, "error");
        return false;
      }

      // Remove from local state immediately for better UX
      setTasks((prev) => prev.filter((t) => t.id !== id));
      // Also refresh to ensure sync
      await loadTasks();
      showToast("🗑️ Task deleted successfully!", "delete");
      return true;
    } catch (err) {
      console.error("❌ Delete failed:", err.response?.data || err.message || err);
      const errorMsg = err.response?.data?.message || "Failed to delete task!";
      showToast(`❌ ${errorMsg}`, "error");
      // Reload tasks to revert optimistic update if delete failed
      await loadTasks();
      return false;
    }
  };

  /* ------------------------------------------------------------
     ✅ TRANSFER TASK TO ANOTHER USER
  ------------------------------------------------------------ */
  const transferTask = async (taskId, newAssignee) => {
    try {
      console.log("🔄 Transferring task:", { taskId, newAssignee });
      const response = await axios.put(
        `${API}/task/${taskId}/transfer`,
        { newAssignee },
        { headers: authHeader }
      );

      if (response.data.success === false) {
        showToast(`❌ ${response.data.message}`, "error");
        return false;
      }

      await loadTasks();
      showToast(`✅ Task transferred to ${newAssignee}!`, "success");
      return true;
    } catch (err) {
      console.error("❌ Transfer failed:", err.response?.data || err);
      const errorMsg = err.response?.data?.message || "Failed to transfer task!";
      showToast(`❌ ${errorMsg}`, "error");
      return false;
    }
  };

  /* ------------------------------------------------------------
     ✅ TOAST HANDLER
  ------------------------------------------------------------ */
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        userList,
        addTask,
        updateTask,
        updateStatus,
        deleteTask,
        transferTask,
        refreshTasks: loadTasks,
      }}
    >
      {children}

      {toast && (
        <div
          className={`fixed bottom-6 right-6 px-5 py-3 rounded-lg shadow-lg text-white text-sm animate-fade-in-up ${
            toast.type === "success"
              ? "bg-green-600"
              : toast.type === "info"
              ? "bg-blue-600"
              : toast.type === "delete"
              ? "bg-red-600"
              : "bg-gray-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out;
        }
      `}</style>
    </TaskContext.Provider>
  );
}

export const useTasks = () => useContext(TaskContext);
