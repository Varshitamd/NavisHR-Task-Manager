import React from "react";
import { useDraggable } from "@dnd-kit/core";

export default function KanbanCard({ task }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
    data: { column: task.status },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="bg-white rounded-xl shadow p-4 cursor-grab transition hover:shadow-md"
    >
      <div className="flex gap-2 mb-2">
        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full capitalize">
          {task.priority || "Medium"}
        </span>
        <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
          {task.assignedTo}
        </span>
      </div>
      <div className="font-medium">{task.title || "Untitled Task"}</div>
      <div className="text-sm text-gray-500 mt-1 line-clamp-2">
        {task.description || "No description"}
      </div>
      <div className="text-xs text-gray-400 mt-2">{task.endDate}</div>
    </div>
  );
}
