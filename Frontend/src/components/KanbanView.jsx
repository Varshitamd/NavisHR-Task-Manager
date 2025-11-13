// src/components/KanbanView.jsx
import React, { useMemo } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useTasks } from "../context/TaskContext";

const STATUSES = ["todo", "in-progress", "pending", "completed"];
const STATUS_LABEL = {
  "todo": "Todo",
  "in-progress": "In Progress",
  "pending": "Pending",
  "completed": "Completed",
};
const PRIORITY_COLOR = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-blue-100 text-blue-700",
};

/* ---------------- Card ---------------- */
const KanbanCard = ({ task }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: task.id,                              // 👈 must be stable
      data: { type: "task", status: task.status }, // 👈 advertise type/status
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      className="bg-white rounded-xl shadow p-4 mb-4 cursor-grab active:cursor-grabbing hover:shadow-lg transition"
    >
      <div className="font-semibold text-gray-800 text-[15px] mb-1">
        {task.taskDetails || "-"}
      </div>

      <div className="text-[12px] text-gray-500 mb-2">
        Assigned To: <b>{task.assignedTo || "—"}</b>
      </div>

      <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-600 mb-2">
        <span>From: {task.dateOfAssignment || "—"}</span>
        <span>To: {task.deadline || "—"}</span>
      </div>

      <div className="flex justify-between items-center">
        <span
          className={`px-2 py-1 rounded-full text-[10px] ${PRIORITY_COLOR[task.priority] || "bg-gray-100 text-gray-700"}`}
        >
          {task.priority || "Medium"}
        </span>
        <span className="text-xs text-gray-400">ID-{String(task.id).slice(0, 4)}</span>
      </div>
    </div>
  );
};

/* ---------------- Column ---------------- */
const KanbanColumn = ({ status, tasks, title }) => {
  // Make the whole column an actual droppable container
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: "column" }, // 👈 advertise as column
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[300px] p-3 rounded-xl ${isOver ? "bg-blue-50" : "bg-gray-50"}`}
    >
      <h2 className="font-semibold text-lg text-gray-700 mb-3">
        {title} ({tasks.length})
      </h2>

      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        {tasks.map((task) => (
          <KanbanCard key={task.id} task={task} />
        ))}
      </SortableContext>
    </div>
  );
};

/* ---------------- Main View ---------------- */
export default function KanbanView() {
  const sensors = useSensors(useSensor(PointerSensor));
  const { tasks, updateTask } = useTasks();

  // Group tasks by status (ensure all columns exist)
  const grouped = useMemo(() => {
    const g = { "todo": [], "in-progress": [], "pending": [], "completed": [] };
    tasks.forEach((t) => {
      const st = (t.status || "").toLowerCase();
      if (g[st]) g[st].push(t);
      else g["todo"].push(t); // fallback
    });
    return g;
  }, [tasks]);

  // Helper: find a task by id
  const findTaskById = (id) => tasks.find((t) => t.id === id);

  // Determine the target column from the "over" drop target
  const getTargetStatus = (over) => {
    if (!over) return null;
    const overType = over.data?.current?.type;
    if (overType === "column") return over.id;
    if (overType === "task") {
      const targetTask = findTaskById(over.id);
      return targetTask ? (targetTask.status || "").toLowerCase() : null;
    }
    // Fallback: if dropped somewhere inside a column container
    return over.id || null;
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;

    const movedId = active.id;
    const movedTask = findTaskById(movedId);
    if (!movedTask) return;

    const targetStatus = getTargetStatus(over);
    if (!targetStatus || targetStatus === (movedTask.status || "").toLowerCase()) return;

    // Update via context (will also refresh UI)
    await updateTask(movedId, { ...movedTask, status: targetStatus });
  };

  return (
    <div className="p-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              title={STATUS_LABEL[status]}
              tasks={grouped[status]}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
