import React, { useState, useEffect } from "react";
import { useTasks } from "../context/TaskContext";
import { useAuth } from "../context/AuthContext";

const EditTaskModal = ({ task, onClose, onSave }) => {
  console.log("task in the edit task modal", task);
  const { userList } = useTasks();
  const { user } = useAuth();

  const [editedTask, setEditedTask] = useState({
    ...task,
    taskName: task.taskName || "",
    taskDesc: task.taskDesc || "",
    startDate: task.startDate || "",
    endDate: task.endDate || "",
    assignTo: task.assignTo || "",
    assignedBy: task.assignedBy || "",
    priority: task.priority || "medium",
    status: task.status || "todo",
  });

  useEffect(() => {
    setEditedTask({
      ...task,
      taskName: task.taskName || "",
      taskDesc: task.taskDesc || "",
      startDate: task.startDate || "",
      endDate: task.endDate || "",
      assignTo: task.assignTo || "",
      assignedBy: task.assignedBy || "",
      priority: task.priority || "medium",
      status: task.status || "todo",
    });
  }, [task]);

  const handleChange = (field, value) => {
    setEditedTask((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!editedTask.taskName.trim()) {
      alert("Task name is required");
      return;
    }
    onSave(editedTask);
  };

  // ✅ Permission logic
  const canEditAll =
    user?.email?.toLowerCase() === editedTask.assignedBy?.toLowerCase();
  const canEditLimited =
    user?.email?.toLowerCase() === editedTask.assignTo?.toLowerCase();

  // ✅ Helper for field disabling
  const disableIfNotAllowed = (isAlwaysEditable = false) => {
    if (canEditAll) return false; // creator can edit all
    if (canEditLimited && isAlwaysEditable) return false; // assignee can edit description/status/priority
    return true; // everyone else read-only
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-[34rem] max-h-[90vh] overflow-y-auto shadow-xl">
        <h2 className="text-xl font-semibold mb-4">Edit Task</h2>

        <div className="space-y-4">
          {/* ✅ Task Name */}
          <div>
            <label className="block text-sm font-medium mb-1">Task Name</label>
            <textarea
              value={editedTask.taskName}
              onChange={(e) => handleChange("taskName", e.target.value)}
              className="w-full border px-3 py-2 rounded"
              rows={2}
              disabled={disableIfNotAllowed()}
            />
          </div>

          {/* ✅ Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={editedTask.taskDesc}
              onChange={(e) => handleChange("taskDesc", e.target.value)}
              className="w-full border px-3 py-2 rounded"
              rows={3}
              disabled={disableIfNotAllowed(true)}
            />
          </div>

          {/* ✅ Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Start Date</label>
              <input
                type="date"
                value={editedTask.startDate}
                onChange={(e) => handleChange("startDate", e.target.value)}
                className="w-full border px-3 py-2 rounded"
                disabled={disableIfNotAllowed()}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">End Date</label>
              <input
                type="date"
                value={editedTask.endDate}
                onChange={(e) => handleChange("endDate", e.target.value)}
                className="w-full border px-3 py-2 rounded"
                disabled={disableIfNotAllowed()}
              />
            </div>
          </div>

          {/* ✅ Assigned To / Assigned By */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Assigned To</label>
              <select
                value={editedTask.assignTo}
                onChange={(e) => handleChange("assignTo", e.target.value)}
                className="w-full border px-3 py-2 rounded"
                disabled={disableIfNotAllowed()}
              >
                <option value="">Select user</option>
                {userList.map((u) => (
                  <option key={u.email} value={u.email}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Assigned By</label>
              <input
                value={editedTask.assignedBy}
                onChange={(e) => handleChange("assignedBy", e.target.value)}
                className="w-full border px-3 py-2 rounded"
                disabled
              />
            </div>
          </div>

          {/* ✅ Priority + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Priority</label>
              <select
                value={editedTask.priority}
                onChange={(e) => handleChange("priority", e.target.value)}
                className="w-full border px-3 py-2 rounded"
                disabled={disableIfNotAllowed(true)}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={editedTask.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="w-full border px-3 py-2 rounded"
                disabled={disableIfNotAllowed(true)}
              >
                <option value="todo">Todo</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In-Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* ✅ Buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Cancel
          </button>

          {(canEditAll || canEditLimited) && (
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditTaskModal;
