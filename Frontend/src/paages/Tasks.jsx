// src/paages/Tasks.jsx
import React, { useEffect, useState } from "react";
import { useRole } from "../context/RoleContext";
import { useAuth } from "../context/AuthContext";
import { fetchAllUsers } from "../api"; // ✅ Import new API
import { FaEdit, FaTrash } from "react-icons/fa";
import TaskModal from "../components/TaskModal";


const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [users, setUsers] = useState([]); // ✅ Store all users for dropdown

  const { currentRole } = useRole();
  const { user } = useAuth();
  const userEmail = user?.email || localStorage.getItem("userEmail");
  const role = currentRole;

  // ✅ Fetch all tasks
  useEffect(() => {
    fetchTasks();
  }, [currentRole]);

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();

      if (currentRole === "admin") {
        setTasks(data); // Admin sees all tasks
      } else {
        const userTasks = data.filter(
          (task) => task.assignedTo === userEmail
        );
        setTasks(userTasks);
      }
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  // ✅ Fetch all users for dropdown (runs once)
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchAllUsers();
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    loadUsers();
  }, []);

  // ✅ Delete a task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      const res = await fetch(`/api/task/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      alert("Failed to delete task");
      console.error("Delete error:", err);
    }
  };

  // ✅ Update status
  const updateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/tasks/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t.id === result.task.id ? result.task : t))
      );
    } catch (err) {
      alert("Status update failed");
      console.error("Update error:", err);
    }
  };

  // ✅ Edit modal handlers
  const openEditModal = (task) => setEditingTask({ ...task });
  const closeEditModal = () => setEditingTask(null);

  const saveEdit = async (task) => {
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });

      if (!res.ok) throw new Error("Failed to update task");
      const saved = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
      closeEditModal();
    } catch (err) {
      alert("Failed to update task: " + err.message);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Tasks</h1>
      <p className="text-gray-500 text-sm mb-4">Current Role: {role}</p>

      {/* ✅ Task Table */}
      <div className="overflow-x-auto">
        <table className="w-full border text-center">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Title</th>
              <th className="px-4 py-2 border">Start</th>
              <th className="px-4 py-2 border">End</th>
              <th className="px-4 py-2 border">Assigned</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td className="px-4 py-2 border">{task.title}</td>
                <td className="px-4 py-2 border">{task.startDate}</td>
                <td className="px-4 py-2 border">{task.endDate}</td>
                <td className="px-4 py-2 border">{task.assignedTo}</td>
                <td className="px-4 py-2 border">
                  <select
                    value={task.status}
                    onChange={(e) => updateStatus(task.id, e.target.value)}
                    className="border px-2 py-1 rounded"
                  >
                    <option value="todo">Todo</option>
                    <option value="in progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="completed">Completed</option>
                  </select>
                </td>
                <td className="px-4 py-2 border">
                  {role === "admin" && (
                    <div className="flex justify-center gap-4">
                      <FaEdit
                        onClick={() => openEditModal(task)}
                        className="text-blue-600 hover:text-blue-800 cursor-pointer"
                        title="Edit Task"
                      />
                      <FaTrash
                        onClick={() => deleteTask(task.id)}
                        className="text-red-600 hover:text-red-800 cursor-pointer"
                        title="Delete Task"
                      />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ Edit Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-lg font-semibold mb-4">Edit Task</h2>

            <input
              value={editingTask.title}
              onChange={(e) =>
                setEditingTask({ ...editingTask, title: e.target.value })
              }
              className="w-full border px-3 py-2 mb-2 rounded"
              placeholder="Title"
            />

            <textarea
              value={editingTask.description}
              onChange={(e) =>
                setEditingTask({ ...editingTask, description: e.target.value })
              }
              className="w-full border px-3 py-2 mb-2 rounded"
              placeholder="Description"
            />

            <input
              type="date"
              value={editingTask.startDate}
              onChange={(e) =>
                setEditingTask({ ...editingTask, startDate: e.target.value })
              }
              className="w-full border px-3 py-2 mb-2 rounded"
            />

            <input
              type="date"
              value={editingTask.endDate}
              onChange={(e) =>
                setEditingTask({ ...editingTask, endDate: e.target.value })
              }
              className="w-full border px-3 py-2 mb-2 rounded"
            />

            {/* ✅ Dropdown for Assigned To */}
            <select
              value={editingTask.assignedTo}
              onChange={(e) =>
                setEditingTask({ ...editingTask, assignedTo: e.target.value })
              }
              className="w-full border px-3 py-2 mb-2 rounded"
            >
              <option value="">Select User</option>
              {users.map((user) => (
                <option key={user.id} value={user.email}>
                  {user.name ? `${user.name} (${user.email})` : user.email}
                </option>
              ))}
            </select>

            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={closeEditModal}
                className="px-4 py-2 bg-gray-500 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={() => saveEdit(editingTask)}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
