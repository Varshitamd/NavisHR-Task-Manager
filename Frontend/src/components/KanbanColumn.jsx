import React from "react";
import KanbanCard from "./KanbanCard";

export default function KanbanColumn({ title, tasks = [] }) {
  const statusLabel = {
    "todo": "To do",
    "in progress": "In Progress",
    "completed": "Completed",
  };

  return (
    <div className="bg-gray-100 rounded-xl p-4 shadow-sm min-h-[300px]">
      <div className="text-lg font-semibold mb-3">{statusLabel[title]} ({tasks.length})</div>
      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <KanbanCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
}
