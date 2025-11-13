import React, { useState, useMemo } from "react";
import { useTasks } from "../context/TaskContext";
import EditTaskModal from "./EditTaskModal";
import TaskDetailsModal from "./TaskDetailsModal";

export default function TaskTable({tasks}) {
  // console.log("areyyyyyyy", tasks, tasks[0].uuid);
  const {updateTask, deleteTask } = useTasks();

  const [search, setSearch] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [assignedToFilter, setAssignedToFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewTask, setViewTask] = useState(null);

  /* ✅ Open Details Modal */
  const openDetails = (task) => setViewTask(task);

  /* ✅ FILTERING */
  const filtered = useMemo(() => {
    let out = tasks;

    if (search) {
      const q = search.toLowerCase();
      out = out.filter((t) =>
        [
          t.uuid,
          t.taskName,
          t.taskDesc,
          t.assignTo,
          t.assignedBy,
          t.startDate,
          t.endDate,
          t.priority,
          t.status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }

    if (assignedToFilter) {
      out = out.filter(
        (t) => (t.assignTo || "").toLowerCase() === assignedToFilter.toLowerCase()
      );
    }

    if (statusFilter) {
      out = out.filter(
        (t) => (t.status || "").toLowerCase() === statusFilter.toLowerCase()
      );
    }

    return out;
  }, [tasks, search, assignedToFilter, statusFilter]);

  /* ✅ PAGINATION */
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const pageSlice = filtered.slice(startIndex, startIndex + pageSize);

  /* ✅ STATUS COLORS */
  const statusClasses = (s) => {
    s = (s || "").toLowerCase();
    switch (s) {
      case "todo": return "bg-blue-100 text-blue-700";
      case "in-progress": return "bg-yellow-100 text-yellow-700";
      case "pending": return "bg-red-100 text-red-700";
      case "completed": return "bg-green-100 text-green-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  /* ✅ PRIORITY COLORS */
  const priorityBadge = (p = "") => {
    p = p.toLowerCase();
    if (p === "high") return "bg-red-100 text-red-700";
    if (p === "low") return "bg-blue-100 text-blue-700";
    return "bg-yellow-100 text-yellow-700"; // medium
  };

  return (
    <div className="p-4">
      {/* ✅ SEARCH + FILTERS */}
      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search tasks..."
          className="border p-2 rounded-xl w-64 shadow-sm"
        />

        <select
          value={assignedToFilter}
          onChange={(e) => {
            setAssignedToFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-2 rounded-xl shadow-sm"
        >
          <option value="">All assignees</option>
          {[...new Set(tasks.map((t) => t.assignTo).filter(Boolean))].map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-2 rounded-xl shadow-sm"
        >
          <option value="">All statuses</option>
          <option value="todo">Todo</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* ✅ TABLE */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-2xl">
        <table className="min-w-full">
          <thead className="bg-indigo-50 text-indigo-800 text-sm uppercase">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Task Name</th>
              <th className="px-4 py-3 text-left">Assign To</th>
              <th className="px-4 py-3 text-left">Assigned By</th>
              <th className="px-4 py-3 text-left">Start Date</th>
              <th className="px-4 py-3 text-left">End Date</th>
              <th className="px-4 py-3 text-left">Priority</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Remarks</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 text-sm">
            {pageSlice.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-6 text-center text-gray-500">
                  No tasks found
                </td>
              </tr>
            ) : (
              pageSlice.map((t) => (
                <tr key={t.uuid}>

                  {/* ✅ ID */}
                  <td className="px-4 py-3 cursor-pointer hover:bg-gray-100"
                      onClick={() => openDetails(t)}>
                    {String(t.uuid).slice(0, 4)}
                  </td>

                  {/* ✅ TASK NAME */}
                  <td className="px-4 py-3 cursor-pointer hover:bg-gray-100"
                      onClick={() => openDetails(t)}>
                    {t.taskName || "-"}
                  </td>

                  {/* ✅ ASSIGNED TO */}
                  <td className="px-4 py-3 cursor-pointer hover:bg-gray-100"
                      onClick={() => openDetails(t)}>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 flex items-center justify-center bg-indigo-100 text-indigo-700 rounded-full">
                        {(t.assignTo || "?")[0].toUpperCase()}
                      </div>
                      <span>{t.assignTo}</span>
                    </div>
                  </td>

                  {/* ✅ ASSIGNED BY */}
                  <td className="px-4 py-3 cursor-pointer hover:bg-gray-100"
                      onClick={() => openDetails(t)}>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 flex items-center justify-center bg-green-100 text-green-700 rounded-full">
                        {(t.assignedBy || "?")[0].toUpperCase()}
                      </div>
                      <span>{ t.assignedBy}</span>
                    </div>
                  </td>

                  {/* ✅ DATES */}
                  <td className="px-4 py-3">{t.startDate}</td>
                  <td className="px-4 py-3">{t.endDate}</td>

                  {/* ✅ PRIORITY BADGE */}
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityBadge(t.priority)}`}>
                      {t.priority}
                    </span>
                  </td>

                  {/* ✅ STATUS DROPDOWN */}
                  <td className="px-4 py-3">
                    <select
                      value={t.status.toLowerCase()}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateTask(t.id, { ...t, status: e.target.value })}
                      className={`border p-1 rounded-lg text-sm ${statusClasses(t.status)}`}
                    >
                      <option value="todo">Todo</option>
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>

                  {/* ✅ REMARKS WITH ATTACHMENTS INDICATOR */}
                  <td className="px-4 py-3 text-xs cursor-pointer hover:bg-gray-100"
                      onClick={() => openDetails(t)}>
                    <div className="flex flex-col gap-1">
                      {t.remarks ? (
                        <div className="text-gray-700 max-w-xs truncate">
                          <strong>Note:</strong> {t.remarks}
                        </div>
                      ) : (
                        <div className="text-gray-400 italic">-</div>
                      )}
                      {t.attachments && t.attachments.length > 0 && (
                        <div className="text-indigo-600 font-semibold">
                          📎 {t.attachments.length} file(s) attached
                        </div>
                      )}
                    </div>
                  </td>

                  {/* ✅ ACTIONS */}
                  <td className="px-4 py-3">
                    <div className="flex gap-2">

                      <button
                        className="px-3 py-1 bg-indigo-500 text-white rounded-md text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingTask(t);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded-md text-xs"
                        onClick={(e) => {
                          console.log("tiiiiiissssssss- ",t)
                          // alert("Delete clicked",  t);
                          e.stopPropagation();
                          setDeleteConfirm(t);
                        }}
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ MODALS */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={async (updatedTask) => {
            console.log(":::::in the save function", updatedTask)
            await updateTask(updatedTask.uuid || updatedTask.id, updatedTask);
            setEditingTask(null);
          }}
        />
      )}

      {viewTask && (
        <TaskDetailsModal task={viewTask} onClose={() => setViewTask(null)} />
      )}

      {/* ✅ DELETE POPUP */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 shadow-xl w-80">
            <h3 className="text-lg font-semibold mb-2">Delete Task?</h3>
            <p className="text-sm text-gray-600 mb-4">This action cannot be undone.</p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  deleteTask(deleteConfirm.uuid);
                  setDeleteConfirm(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ PAGINATION */}
      <div className="flex justify-between items-center mt-6">
        <div>
          <span>Rows:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border p-1 rounded ml-2"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </div>

        <div className="flex gap-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded border text-sm ${
                currentPage === i + 1
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
