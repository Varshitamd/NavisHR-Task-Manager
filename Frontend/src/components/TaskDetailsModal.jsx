// ✅ src/components/TaskDetailsModal.jsx
import React, { useEffect, useState } from "react";
import { useTasks } from "../context/TaskContext";
import EditTaskModal from "./EditTaskModal"; // import your edit modal file
import { updateTask } from "../api";

/* ✅ Helper: date formatter */
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

/* ✅ Convert field-diff logs into readable bullet items */
function renderChanges(details = {}) {
  const items = [];
  Object.entries(details).forEach(([field, value]) => {
    if (value?.from !== undefined) {
      items.push({
        field,
        from: value.from ?? "—",
        to: value.to ?? "—",
      });
    }
  });
  return items;
}

/* ✅ Determine color border based on log type */
function getBorderColor(action) {
  switch (action) {
    case "UPDATED":
      return "border-yellow-400";
    case "STATUS_CHANGED":
      return "border-green-500";
    case "DELETED":
      return "border-red-500";
    default:
      return "border-gray-300";
  }
}

export default function TaskDetailsModal({ task, onClose }) {
  const { deleteTask } = useTasks();
  const [logs, setLogs] = useState([]);
  const [showEdit, setShowEdit] = useState(false);

  // ✅ Load history from backend
  useEffect(() => {
    if (!task?.id) return;
    fetch(`http://localhost:3001/api/task/${task.id}/history`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        const filtered = (data || []).filter((log) => log.action !== "CREATED");
        setLogs(filtered);
      })
      .catch((err) => console.error("History load error:", err));
  }, [task]);

  if (!task) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-center items-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl p-6 relative overflow-y-auto max-h-[90vh]">
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-600 hover:text-black text-xl"
          >
            ✕
          </button>

          {/* Edit + Delete */}
          <div className="absolute top-3 right-12 flex gap-2">
            <button
              onClick={() => setShowEdit(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to delete this task?")) {
                  deleteTask(task.id);
                  onClose();
                }
              }}
              className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
            >
              Delete
            </button>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-semibold mb-4 pr-28">{task.taskName}</h2>

          {/* Badges */}
          <div className="flex gap-3 mb-6">
            <span className="px-3 py-1 rounded-full bg-gray-200 text-gray-700 capitalize">
              {task.status}
            </span>
            <span className="px-3 py-1 rounded-full bg-yellow-200 text-yellow-700 capitalize">
              {task.priority}
            </span>
          </div>

          {/* Info Panel */}
          <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border">
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Assigned To
              </p>
              <p className="text-gray-800 mt-1">{task.assignTo || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Due Date
              </p>
              <p className="text-gray-800 mt-1">{formatDate(task.endDate)}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Start Date
              </p>
              <p className="text-gray-800 mt-1">{formatDate(task.startDate)}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Department
              </p>
              <p className="text-gray-800 mt-1">—</p>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-line">
              {task.taskDesc || "—"}
            </p>
          </div>

          {/* ✅ Task History */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Task History</h3>

            {logs.length === 0 ? (
              <p className="text-gray-500">No updates available.</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => {
                  const changeList = renderChanges(log.details || {});
                  return (
                    <div
                      key={log.id}
                      className={`border-l-4 ${getBorderColor(
                        log.action
                      )} rounded-lg p-4 bg-gray-50 shadow-sm`}
                    >
                      <p className="font-semibold text-gray-800">
                        {log.action === "UPDATED" && "📝 Task Updated"}
                        {log.action === "STATUS_CHANGED" && "🔄 Status Changed"}
                        {log.action === "DELETED" && "🗑️ Task Deleted"}
                      </p>
                      <p className="text-xs text-gray-500 mb-2">
                        by {log.actor} — {formatDate(log.createdAt)}
                      </p>
                      {changeList.length > 0 && (
                        <ul className="text-gray-700 text-sm list-disc ml-5">
                          {changeList.map((c, idx) => (
                            <li key={idx}>
                              <strong className="capitalize">{c.field}</strong>{" "}
                              changed from{" "}
                              <span className="text-red-600">{String(c.from)}</span>{" "}
                              →{" "}
                              <span className="text-green-600">{String(c.to)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ✅ Separate Edit Modal opens above */}
      {showEdit && (
        <EditTaskModal
          task={task}
          onClose={() => setShowEdit(false)}
          onSave={() => {console.log("task in the editTaskModal:::::", task, task.uuid);updateTask(task.uuid, task)}}
        />
      )}
    </>
  );
}
