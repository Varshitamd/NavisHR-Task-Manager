// ✅ src/components/TaskModal.jsx
import { useState, useEffect } from "react";
import { useTasks } from "../context/TaskContext";
import { useAuth } from "../context/AuthContext";

function getInitials(name = "") {
  return name
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

export default function TaskModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const { addTask, userList, refreshTasks } = useTasks();

  const [title, setTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [startDate, setStartDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [remarks, setRemarks] = useState("");
  const [files, setFiles] = useState([]);

  // Debug: Log userList when it changes
  useEffect(() => {
    console.log("🔍 TaskModal - userList updated:", userList);
  }, [userList]);

  if (!isOpen) return null;

  /* ✅ Select files */
  const onPickFiles = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const removeFile = (name) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  /* ✅ MAIN FORM SUBMISSION */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !assignedTo.trim() || !startDate.trim()) {
      alert("Please fill Task Name, Assigned To, and Start Date.");
      return;
    }

    const fd = new FormData();
    fd.append("taskName", title);
    fd.append("taskDesc", description);
    fd.append("startDate", startDate);
    fd.append("endDate", deadline || startDate);
    fd.append("assignTo", assignedTo);
    fd.append("status", status);
    fd.append("priority", priority);
    fd.append("remarks", remarks);

    files.forEach((file) => fd.append("attachments", file));

    try {
      await addTask(fd);
      await refreshTasks();

      alert("✅ Task created successfully!");

      onClose();

      // reset
      setTitle("");
      setAssignedTo("");
      setStartDate("");
      setDeadline("");
      setDescription("");
      setStatus("todo");
      setPriority("medium");
      setRemarks("");
      setFiles([]);

    } catch (err) {
      console.error("Task create error:", err);
      alert("❌ Failed to create task.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-3xl p-8 rounded-2xl shadow-xl relative">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-black text-xl"
        >
          ×
        </button>

        <h2 className="text-2xl font-bold mb-6">Create New Task</h2>

        {/* ✅ FORM STARTS */}
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">

          {/* Task Name */}
          <div className="col-span-2">
            <label className="font-medium text-gray-700">Task Name</label>
            <textarea
              rows="2"
              className="w-full border rounded-lg p-2 mt-1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="col-span-2">
            <label className="font-medium text-gray-700">Description</label>
            <textarea
              rows="3"
              className="w-full border rounded-lg p-2 mt-1"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="font-medium text-gray-700">Start Date</label>
            <input
              type="date"
              className="w-full border rounded-lg p-2 mt-1"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          {/* End Date */}
          <div>
            <label className="font-medium text-gray-700">End Date</label>
            <input
              type="date"
              className="w-full border rounded-lg p-2 mt-1"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          {/* Assigned To */}
          <div>
            <label className="font-medium text-gray-700">Assigned To</label>
            <select
              className="w-full border p-2 rounded-lg mt-1"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              required
            >
              <option value="">
                {userList.length === 0 ? "Loading users..." : "Select user"}
              </option>
              {userList.length > 0 ? (
                userList.map((u) => (
                  <option key={u.email} value={u.email}>
                    {u.name}
                  </option>
                ))
              ) : (
                <option disabled>No users available</option>
              )}
            </select>
          </div>

          {/* Assigned By */}
          <div>
            <label className="font-medium text-gray-700">Assigned By</label>
            <div className="flex items-center gap-3 border rounded-lg p-2 mt-1">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                {getInitials(user?.name || user?.email || "A")}
              </div>
              <div>
                <div className="font-semibold">{user?.name}</div>
                <div className="text-sm text-gray-500">{user?.email}</div>
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="font-medium text-gray-700">Status</label>
            <select
              className="w-full border rounded-lg p-2 mt-1"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="font-medium text-gray-700">Priority</label>
            <select
              className="w-full border rounded-lg p-2 mt-1"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Remarks */}
          <div className="col-span-2">
            <label className="font-medium text-gray-700">Remarks</label>
            <textarea
              rows="2"
              className="w-full border rounded-lg p-2 mt-1"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add any notes or references about the task, especially if attachments are included"
            />
          </div>

          {/* Attachments */}
          <div className="col-span-2">
            <label className="font-medium text-gray-700">Attachments</label>
            <input
              type="file"
              className="w-full border p-2 rounded-lg mt-1"
              multiple
              onChange={onPickFiles}
            />

            {files.length > 0 && (
              <div className="mt-3">
                <div className="text-xs font-semibold text-gray-600 mb-2">Selected Files ({files.length}):</div>
                <div className="flex flex-wrap gap-2">
                  {files.map((file) => (
                    <span
                      key={file.name}
                      className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs flex items-center gap-2 border border-indigo-300"
                    >
                      📎 {file.name}
                      <button
                        type="button"
                        className="text-red-500 font-bold hover:text-red-700"
                        onClick={() => removeFile(file.name)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ✅ Submit Button — FIXED ✅ */}
          <div className="col-span-2 flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-gray-300 rounded"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Create Task
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
