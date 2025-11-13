import { useEffect, useState } from "react";
import { useRole } from "../context/RoleContext";
import { useAuth } from "../context/AuthContext";

export default function Completed() {
  const [tasks, setTasks] = useState([]);
  const { currentRole } = useRole();
  const { user } = useAuth();
  const userEmail = user?.email || localStorage.getItem("userEmail");

  useEffect(() => {
    fetchTasks();
  }, [currentRole]);

  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/tasks");
      const data = await res.json();

      const completed = data.filter((task) => task.status === "completed");

      if (currentRole === "admin") {
        setTasks(completed); // Admin sees all completed tasks
      } else {
        const userTasks = completed.filter((task) => task.assignedTo === userEmail);
        setTasks(userTasks); // User sees only their completed tasks
      }
    } catch (err) {
      console.error("❌ Error loading completed tasks:", err);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">✅ Completed Tasks</h2>
      {tasks.length === 0 ? (
        <p className="text-gray-500">No tasks completed yet.</p>
      ) : (
        <ul className="space-y-4">
          {tasks.map((task) => (
            <li key={task.id} className="bg-green-100 p-4 rounded shadow">
              <h3 className="text-lg font-semibold">{task.title}</h3>
              <p>{task.description}</p>
              <p className="text-sm text-gray-600">
                Assigned to: {task.assignedTo}
              </p>
              <p className="text-sm text-gray-600">
                Deadline: {task.endDate}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
