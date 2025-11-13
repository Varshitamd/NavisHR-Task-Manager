import { useState, useEffect } from "react";
import { useRole } from "../context/RoleContext";
import { useAuth } from "../context/AuthContext";

export default function TODO() {
  const [todoTasks, setTodoTasks] = useState([]);
  const { currentRole } = useRole();
  const { user } = useAuth();
  const userEmail = user?.email || localStorage.getItem("userEmail");

  useEffect(() => {
    fetch("http://localhost:3001/api/tasks")
      .then((res) => res.json())
      .then((data) => {
        // Step 1: Filter by status
        const todos = data.filter((task) => task.status === "todo");

        // Step 2: Filter by role
        if (currentRole === "admin") {
          setTodoTasks(todos); // Admin sees all TODOs
        } else {
          const userTodos = todos.filter((task) => task.assignedTo === userEmail);
          setTodoTasks(userTodos); // User sees only their TODOs
        }
      })
      .catch((err) => console.error("Failed to load tasks:", err));
  }, [currentRole]);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span className="text-yellow-600 text-3xl">📝</span>
        Todo Tasks
      </h2>

      {todoTasks.length === 0 ? (
        <p className="text-gray-600">No tasks in TODO status.</p>
      ) : (
        <div className="space-y-4">
          {todoTasks.map((task) => (
            <div
              key={task.id}
              className="bg-yellow-50 border border-yellow-200 rounded p-4 shadow-sm"
            >
              <h3 className="font-bold text-lg text-gray-800">{task.title}</h3>
              <p className="text-sm text-gray-700 mb-2">{task.description}</p>
              <p className="text-sm text-gray-600">
                Assigned to: <span className="font-medium">{task.assignedTo}</span>
              </p>
              <p className="text-sm text-gray-600">
                Deadline: <span className="font-medium">{task.endDate}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
