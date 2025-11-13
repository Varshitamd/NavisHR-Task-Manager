// ✅ src/pages/UserDashboardShell.jsx
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import TaskTable from "../components/TaskTable";
import TaskModal from "../components/TaskModal";


export default function UserDashboardShell() {
  const [tab, setTab] = useState("my-tasks");
  const { user, token } = useAuth();

  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (!user?.email || !token) {
      console.log("❌ Missing user or token:", { user: user?.email, token: !!token });
      setLoading(false);
      return;
    }

    setLoading(true);

    const fetchTasks = async () => {
      try {
        console.log("📥 Fetching tasks with token:", token.substring(0, 20) + "...");
        const res = await fetch("http://localhost:3001/api/task/all", {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) {
          console.error(`❌ Failed to fetch tasks: ${res.status} ${res.statusText}`);
          const errorData = await res.text();
          console.error("Error response:", errorData);
          setAllTasks([]);
          return;
        }

        const data = await res.json();
        console.log("✅ Tasks fetched successfully:", data);
        setAllTasks(data || []);
      } catch (err) {
        console.error("❌ Error fetching tasks:", err);
        setAllTasks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [user, token]);

  const myTasks = allTasks.filter(
    (t) => t.assignTo?.toLowerCase() === user?.email?.toLowerCase()
  );

  const assignedTasks = allTasks.filter(
    (t) => t.assignedBy?.toLowerCase() === user?.email?.toLowerCase()
  );
  console.log("mytskssssssssssssss---- ", allTasks, "this one",assignedTasks)

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-['Raleway',sans-serif]">
      <Sidebar activeTab={tab} setActiveTab={setTab} user={user} />

      <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
        {/* ✅ Global New Task Button */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
          >
            ➕ New Task
          </button>
        </div>

        {/* ✅ Tabs */}
        {tab === "my-tasks" && (
          <TaskSection
            title="📋 My Tasks"
            description="Tasks assigned to you"
            tasks={myTasks}
            loading={loading}
          />
        )}
        {tab === "assigned-tasks" && (
          <TaskSection
            title="📤 Assigned Tasks"
            description="Tasks you assigned to others"
            tasks={assignedTasks}
            loading={loading}
          />
        )}
        {tab === "team-tasks" && (
          <div className="p-10 text-gray-600 text-center text-lg">
            👥 <b>Team Tasks</b>
            <br />
            (Manager view coming soon)
          </div>
        )}

        {/* ✅ Create Task Modal (Global) */}
       {showCreate && <TaskModal isOpen={showCreate} onClose={() => setShowCreate(false)} />}

      </main>
    </div>
  );
}

/* --------------------------------------- */
function TaskSection({ title, description, tasks, loading }) {
  console.log("insidexfjdir5kit868ie4jumyf5col6r8g;p7", tasks)
  console.log("inside trhe sectionA: ::::", tasks)
  const totals = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status?.toLowerCase() === "todo").length,
    inProgress: tasks.filter((t) =>
      ["in-progress", "in progress"].includes(t.status?.toLowerCase())
    ).length,
    pending: tasks.filter((t) => t.status?.toLowerCase() === "pending").length,
    completed: tasks.filter((t) => t.status?.toLowerCase() === "completed").length,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
        <p className="text-gray-500">{description}</p>
      </div>

      <div className="grid grid-cols-5 gap-6 mb-8">
        <StatCard title="Total" value={totals.total} color="purple" />
        <StatCard title="Todo" value={totals.todo} color="blue" />
        <StatCard title="In Progress" value={totals.inProgress} color="yellow" />
        <StatCard title="Pending" value={totals.pending} color="red" />
        <StatCard title="Completed" value={totals.completed} color="green" />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md">
        {loading ? (
          <p className="text-gray-500 text-center py-10">Loading...</p>
        ) : tasks.length === 0 ? (
          <EmptyState />
        ) : (
          <TaskTable tasks={tasks} />
        )}
      </div>
    </div>
  );
}

/* --------------------------------------- */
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

/* --------------------------------------- */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-3">🪶</div>
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">No tasks found</h2>
      <p className="text-gray-500 max-w-md">
        You don’t have any tasks here yet. Once you’re assigned or assign one,
        it’ll show up automatically.
      </p>
    </div>
  );
}
