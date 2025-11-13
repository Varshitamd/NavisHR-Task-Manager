// ✅ src/components/TaskDetailsModal.jsx
import React, { useEffect, useState } from "react";
import { useTasks } from "../context/TaskContext";
import EditTaskModal from "./EditTaskModal";
import TransferTaskModal from "./TransferTaskModal";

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
  const { deleteTask, updateTask, transferTask, tasks } = useTasks();
  const [logs, setLogs] = useState([]);
  const [showEdit, setShowEdit] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [currentTask, setCurrentTask] = useState(task);
  const [activeTab, setActiveTab] = useState("history"); // "history" or "transfer"

  // ✅ Keep task data in sync with the tasks context
  useEffect(() => {
    const updatedTask = tasks.find(t => t.id === task.id);
    if (updatedTask) {
      setCurrentTask(updatedTask);
    }
  }, [tasks, task.id]);

  // ✅ Load history from backend
  const loadHistory = async () => {
    if (!currentTask?.id && !currentTask?.uuid) return;
    
    // Use uuid if available, otherwise use id (both should be the same)
    const taskId = currentTask.uuid || currentTask.id;
    
    try {
      console.log("📜 Loading history for task:", taskId);
      const response = await fetch(`http://localhost:3001/api/task/${taskId}/history`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      
      if (!response.ok) {
        console.error("History response status:", response.status);
        setLogs([]);
        return;
      }
      
      const data = await response.json();
      console.log("📜 History data received:", data);
      
      // Filter out CREATED action to show only updates
      const filtered = (data || []).filter((log) => log.action !== "CREATED");
      setLogs(filtered);
    } catch (err) {
      console.error("❌ History load error:", err);
      setLogs([]);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [currentTask]);

  if (!currentTask) return null;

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

          {/* Edit + Delete + Transfer */}
          <div className="absolute top-3 right-12 flex gap-2">
            <button
              onClick={() => setShowEdit(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => setShowTransfer(true)}
              className="px-3 py-1 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm"
            >
              🔄 Transfer
            </button>
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to delete this task?")) {
                  deleteTask(currentTask.id);
                  onClose();
                }
              }}
              className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
            >
              Delete
            </button>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-semibold mb-4 pr-28">{currentTask.taskName}</h2>

          {/* Badges */}
          <div className="flex gap-3 mb-6">
            <span className="px-3 py-1 rounded-full bg-gray-200 text-gray-700 capitalize">
              {currentTask.status}
            </span>
            <span className="px-3 py-1 rounded-full bg-yellow-200 text-yellow-700 capitalize">
              {currentTask.priority}
            </span>
          </div>

          {/* Info Panel */}
          <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border">
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Assigned To
              </p>
              <p className="text-gray-800 mt-1">{currentTask.assignTo || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Due Date
              </p>
              <p className="text-gray-800 mt-1">{formatDate(currentTask.endDate)}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Start Date
              </p>
              <p className="text-gray-800 mt-1">{formatDate(currentTask.startDate)}</p>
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
              {currentTask.taskDesc || "—"}
            </p>
          </div>

          {/* ✅ Remarks */}
          {currentTask.remarks && (
            <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <h3 className="text-lg font-semibold mb-2 text-blue-900">📝 Remarks</h3>
              <p className="text-blue-800 whitespace-pre-line">
                {currentTask.remarks}
              </p>
            </div>
          )}

          {/* ✅ Attachments */}
          {currentTask.attachments && currentTask.attachments.length > 0 && (
            <div className="mt-6 bg-green-50 border-l-4 border-green-500 p-4 rounded">
              <h3 className="text-lg font-semibold mb-3 text-green-900">
                📎 Attachments ({currentTask.attachments.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {currentTask.attachments.map((file, idx) => (
                  <a
                    key={idx}
                    href={`http://localhost:3001/uploads/tasks/${file}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-200 text-green-800 px-3 py-2 rounded-lg text-sm hover:bg-green-300 transition flex items-center gap-2"
                  >
                    📄 {file}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ✅ TABS: History & Transfer */}
          <div className="mt-8">
            {/* Tab Buttons */}
            <div className="flex gap-4 border-b mb-4">
              <button
                onClick={() => setActiveTab("history")}
                className={`pb-3 px-2 font-semibold text-sm transition ${
                  activeTab === "history"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                📜 History
              </button>
              <button
                onClick={() => setActiveTab("transfer")}
                className={`pb-3 px-2 font-semibold text-sm transition ${
                  activeTab === "transfer"
                    ? "text-purple-600 border-b-2 border-purple-600"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                🔄 Transfer
              </button>
            </div>

            {/* History Tab */}
            {activeTab === "history" && (
              <div>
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
                            {log.action === "TRANSFERRED" && "🔄 Task Transferred"}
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
            )}

            {/* Transfer Tab */}
            {activeTab === "transfer" && (
              <div>
                <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded mb-4">
                  <p className="text-sm text-purple-800">
                    <strong>Current Assignment:</strong> {currentTask.assignTo}
                  </p>
                  <p className="text-sm text-purple-700 mt-1">
                    Use the button above to transfer this task to another team member.
                  </p>
                </div>
                <button
                  onClick={() => setShowTransfer(true)}
                  className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold transition flex items-center justify-center gap-2"
                >
                  🔄 Transfer Task Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ✅ Separate Edit Modal opens above */}
      {showEdit && (
        <EditTaskModal
          task={currentTask}
          onClose={() => setShowEdit(false)}
          onSave={async (editedTask) => {
            console.log("📝 Saving edited task:", editedTask);
            const success = await updateTask(currentTask.id, editedTask);
            if (success) {
              console.log("✅ Task saved successfully, refreshing history...");
              setShowEdit(false);
              // ✅ Refresh history to show the update log
              // Wait a moment for backend to process
              setTimeout(() => {
                console.log("📜 Reloading history after edit...");
                loadHistory();
              }, 500);
              // Don't close the details modal - let user see the updated history
              // onClose(); 
            } else {
              console.error("❌ Failed to save task");
            }
          }}
        />
      )}

      {/* ✅ Transfer Modal */}
      {showTransfer && (
        <TransferTaskModal
          task={currentTask}
          onClose={() => setShowTransfer(false)}
          onTransfer={async (newAssignee) => {
            console.log("🔄 Transferring task to:", newAssignee);
            const success = await transferTask(currentTask.id, newAssignee);
            if (success) {
              console.log("✅ Task transferred successfully, refreshing...");
              // ✅ Refresh history to show the transfer log
              setTimeout(() => {
                console.log("📜 Reloading history after transfer...");
                loadHistory();
              }, 500);
            }
            return success;
          }}
        />
      )}
    </>
  );
}
