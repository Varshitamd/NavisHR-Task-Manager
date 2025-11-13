import React, { useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import KanbanColumn from "./KanbanColumn"; // We'll create this next
import { fetchTasks } from "../api";

const COLUMNS = ["todo", "in progress", "completed"];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    fetchTasks().then((data) => setTasks(data));
  }, []);

  const grouped = COLUMNS.reduce((acc, status) => {
    acc[status] = tasks.filter((t) => t.status === status);
    return acc;
  }, {});

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldStatus = tasks.find((t) => t.id === active.id)?.status;
    const newStatus = over.data.current?.column;

    if (oldStatus !== newStatus) {
      const updatedTasks = tasks.map((task) =>
        task.id === active.id ? { ...task, status: newStatus } : task
      );
      setTasks(updatedTasks);
      // TODO: Call updateTaskStatus(id, newStatus) to persist
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Tasks</h2>
        <button className="bg-orange-500 text-white px-4 py-2 rounded-xl shadow">
          + Add Task
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map((status) => (
            <SortableContext key={status} items={grouped[status]?.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <KanbanColumn title={status} tasks={grouped[status]} />
            </SortableContext>
          ))}
        </div>
      </DndContext>
    </div>
  );
}
