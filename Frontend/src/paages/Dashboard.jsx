import { useState, useEffect } from "react";

const ADMIN_EMAIL = "varshitam@navishr.com";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    assignedTo: "",
    status: "todo",
  });

  // 🚀 Fetch tasks from backend
  useEffect(() => {
    fetch("http://localhost:3001/api/task/create")
      .then((res) => res.json())
      .then((data) => setTasks(data))
      .catch((err) => console.error("Failed to fetch tasks", err));
  }, []);

  // 📧 Send notification
  const sendNotification = async (to, subject, message) => {
    try {
      await fetch("http://localhost:3001/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, message }),
      });
    } catch (err) {
      console.error("❌ Email failed:", err);
    }
  };

  // 📩 Add new task (POST)
  const handleAddTask = async (e) => {
    e.preventDefault();

    const task = { ...newTask };
    const res = await fetch("http://localhost:3001/api/task/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });

    if (res.ok) {
      const savedTask = await res.json();
      setTasks([...tasks, savedTask]);
      setShowModal(false);

      await sendNotification(
        task.assignedTo,
        "New Task Assigned",
        `You've been assigned a task: ${task.title}`
      );

      await sendNotification(
        ADMIN_EMAIL,
        "Task Assigned",
        `You assigned "${task.title}" to ${task.assignedTo}`
      );

      setNewTask({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        assignedTo: "",
        status: "todo",
      });
    }
  };

  // ✅ Change task status (PUT)
  const handleStatusChange = async (id, newStatus) => {
    const res = await fetch(`http://localhost:3001/api/task/{id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      const updated = tasks.map((t) =>
        t.id === id ? { ...t, status: newStatus } : t
      );
      setTasks(updated);

      const task = tasks.find((t) => t.id === id);
      if (!task) return;

      if (newStatus === "in-progress") {
        await sendNotification(ADMIN_EMAIL, "Task In Progress", `${task.title} started.`);
      } else if (newStatus === "submit-review") {
        await sendNotification(ADMIN_EMAIL, "Submitted for Review", `${task.title} is submitted.`);
      } else if (newStatus === "completed") {
        await sendNotification(task.assignedTo, "Task Completed", `${task.title} is marked as completed.`);
      }
    }
  };

  // ❌ Delete task
  const handleDelete = async (id) => {
    const res = await fetch(`http://localhost:3001/api/task/{id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      const updated = tasks.filter((t) => t.id !== id);
      setTasks(updated);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewTask((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">Tasks</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Create Task
        </button>
      </div>

      <div className="bg-white border rounded p-4 shadow">
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center">No tasks yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2">Title</th>
                <th className="p-2">Start</th>
                <th className="p-2">End</th>
                <th className="p-2">Assigned</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td className="p-2">{task.title}</td>
                  <td className="p-2">{task.startDate}</td>
                  <td className="p-2">{task.endDate}</td>
                  <td className="p-2">{task.assignedTo}</td>
                  <td className="p-2">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task.id, e.target.value)
                      }
                      className="border px-2 py-1 rounded"
                    >
                      <option value="todo">To-Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="submit-review">Submit Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                  <td className="p-2">
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                    
                  
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create Task</h3>
            <form onSubmit={handleAddTask} className="space-y-3">
              <input
                type="text"
                name="title"
                placeholder="Title"
                value={newTask.title}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />
              <textarea
                name="description"
                placeholder="Description"
                value={newTask.description}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
              <input
                type="date"
                name="startDate"
                value={newTask.startDate}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />
              <input
                type="date"
                name="endDate"
                value={newTask.endDate}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />
              <input
                type="email"
                name="assignedTo"
                placeholder="Assigned To (email)"
                value={newTask.assignedTo}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="border px-4 py-2 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
