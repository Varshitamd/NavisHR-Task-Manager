// ✅ src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import TaskTable from "../components/TaskTable";
import KanbanView from "../components/KanbanView";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { userList } = useTasks();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState("table");

  // ✅ Correct backend DTO field names
  const [form, setForm] = useState({
    taskName: "",
    taskDesc: "",
    startDate: "",
    endDate: "",
    assignTo: "",
    assignedBy: "",
    status: "todo",
    priority: "medium",
  });

  // ✅ Fetch only tasks assigned TO this user
  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);

    fetch("http://localhost:3001/api/task/my-tasks", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setTasks(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching my tasks:", err);
        setLoading(false);
      });
  }, [user]);

  // ✅ Handle Create Task
  const handleCreate = async (e) => {
    e.preventDefault();

    if (!form.taskName || !form.assignTo || !form.startDate) {
      alert("Please enter Task Name, Assigned To, and Start Date");
      return;
    }

    const fd = new FormData();
    fd.append("taskName", form.taskName);
    fd.append("taskDesc", form.taskDesc);
    fd.append("startDate", form.startDate);
    fd.append("endDate", form.endDate || form.startDate);
    fd.append("assignTo", form.assignTo);
    fd.append("assignedBy", user?.email);
    fd.append("status", form.status);
    fd.append("priority", form.priority);

    try {
      await fetch("http://localhost:3001/api/task/create-with-files", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: fd,
      });
      alert("✅ Task Created Successfully!");
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert("Failed to create task.");
    }
  };

  const totals = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status?.includes("progress")).length,
    pending: tasks.filter((t) => t.status === "pending").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen font-['Raleway',sans-serif]">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">My Tasks</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user?.email}</p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
        >
          New Task
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-5 gap-6 mb-10 w-full">
        <StatCard title="Total Tasks" value={totals.total} color="purple" />
        <StatCard title="Todo" value={totals.todo} color="blue" />
        <StatCard title="In Progress" value={totals.inProgress} color="yellow" />
        <StatCard title="Pending" value={totals.pending} color="red" />
        <StatCard title="Completed" value={totals.completed} color="green" />
      </div>

      {/* VIEW TOGGLE */}
      <div className="flex justify-end mb-4">
        <div className="bg-white shadow rounded-lg inline-flex overflow-hidden">
          <button
            onClick={() => setView("table")}
            className={`px-5 py-2 font-medium transition ${
              view === "table" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Table View
          </button>
          <button
            onClick={() => setView("kanban")}
            className={`px-5 py-2 font-medium transition ${
              view === "kanban" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Kanban View
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        {loading ? (
          <p className="text-center text-gray-500 py-10">Loading your tasks...</p>
        ) : view === "table" ? (
          <TaskTable tasks={tasks} />
        ) : (
          <KanbanView tasks={tasks} userList={userList} />
        )}
      </div>

      {/* CREATE TASK MODAL */}
      {showForm && (
        <CreateTaskModal
          open={true}
          user={user}
          userList={userList}
          form={form}
          setForm={setForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}

/* --------------------------------- */
function StatCard({ title, value, color }) {
  const colors = {
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
    green: "bg-green-100 text-green-700",
  };
  return (
    <div className={`p-6 rounded-xl shadow-sm ${colors[color]} bg-opacity-70`}>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

/* --------------------------------- */
function CreateTaskModal({ open, onClose, onSubmit, form, setForm, user, userList }) {
  if (!open) return null;
  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 font-['Raleway',sans-serif]">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl bg-white p-8 rounded-2xl shadow-2xl relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-black text-xl"
          >
            ✕
          </button>

          <h2 className="text-2xl font-semibold mb-6">Create New Task</h2>
          <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Labeled>
              <Label>Task Name</Label>
              <textarea
                rows={2}
                value={form.taskName}
                onChange={(e) => set("taskName", e.target.value)}
                className="input"
              />
            </Labeled>
            <Labeled>
              <Label>Description</Label>
              <textarea
                rows={3}
                value={form.taskDesc}
                onChange={(e) => set("taskDesc", e.target.value)}
                className="input"
              />
            </Labeled>
            <Labeled>
              <Label>Start Date</Label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
                className="input"
              />
            </Labeled>
            <Labeled>
              <Label>End Date</Label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
                className="input"
              />
            </Labeled>
            <Labeled className="md:col-span-2">
              <Label>Assigned To</Label>
              <select
                value={form.assignTo}
                onChange={(e) => set("assignTo", e.target.value)}
                className="input"
              >
                <option value="">Select user</option>
                {userList.map((u) => (
                  <option key={u.email} value={u.email}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled>
              <Label>Assigned By</Label>
              <div className="input flex items-center gap-3">
                <Avatar text={user?.email} />
                <div>
                  <div className="font-semibold text-gray-800">{user?.name}</div>
                  <div className="text-sm text-gray-500">{user?.email}</div>
                </div>
              </div>
            </Labeled>
            <Labeled>
              <Label>Status</Label>
              <select
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
                className="input"
              >
                <option value="todo">Todo</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </Labeled>
            <Labeled>
              <Label>Priority</Label>
              <select
                value={form.priority}
                onChange={(e) => set("priority", e.target.value)}
                className="input"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </Labeled>

            <div className="md:col-span-2 flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
              >
                Create Task
              </button>
            </div>
          </form>
          <style>{`
            .input {
              @apply w-full rounded-xl border border-gray-300 bg-white px-3 py-2 shadow-sm 
              focus:border-blue-400 focus:ring-2 focus:ring-blue-200 outline-none;
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}

function Labeled({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}
function Label({ children }) {
  return <label className="text-sm font-medium text-gray-700 mb-1 block">{children}</label>;
}
function Avatar({ text }) {
  return (
    <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
      {(text || "A").charAt(0).toUpperCase()}
    </div>
  );
}
