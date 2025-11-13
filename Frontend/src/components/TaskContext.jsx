// import { createContext, useContext, useState, useEffect } from "react";
// import {
//   fetchTasks,
//   createTask,
//   updateTask as apiUpdateTask,
//   updateTaskStatus as apiUpdateTaskStatus,
//   deleteTask as apiDeleteTask,
//   fetchAllUsers,
// } from "../api";

// // Context
// const TaskContext = createContext();

// export function TaskProvider({ children }) {
//   const [tasks, setTasks] = useState([]);
//   const [userList, setUserList] = useState([]);

//   /* ------------------------------------------------------------
//      FETCH TASKS
//   ------------------------------------------------------------ */
//   useEffect(() => {
//     let mounted = true;
//     const load = async () => {
//       try {
//         const serverTasks = await fetchTasks();
//         if (Array.isArray(serverTasks) && mounted) {
//           const mapped = serverTasks.map((t) => ({
//             id: t.uuid || t.id,
//             taskDetails: t.taskDesc || t.taskName || "",
//             dateOfAssignment: t.startDate || "",
//             deadline: t.endDate || "",
//             assignedTo: t.assignTo || "",
//             assignedByPerson: t.assignedBy || "",
//             status: t.status || "",
//             priority: t.priority || "Medium",
//             remarks: t.remarks || "",
//             attachments: t.attachments || [],
//           }));
//           setTasks(mapped);
//         }
//       } catch (err) {
//         console.warn(
//           "Could not load tasks from server, using localStorage fallback:",
//           err.message || err
//         );
//         const stored = localStorage.getItem("tasks");
//         if (stored && mounted) setTasks(JSON.parse(stored));
//       }
//     };

//     load();
//     return () => {
//       mounted = false;
//     };
//   }, []);

//   /* ------------------------------------------------------------
//      FETCH USERS FOR DROPDOWN
//   ------------------------------------------------------------ */
//   useEffect(() => {
//     fetchAllUsers()
//       .then(setUserList)
//       .catch((err) => console.warn("Failed to load users:", err.message));
//   }, []);

//   /* ------------------------------------------------------------
//      SYNC LOCAL STORAGE
//   ------------------------------------------------------------ */
//   useEffect(() => {
//     localStorage.setItem("tasks", JSON.stringify(tasks));
//   }, [tasks]);

//   /* ------------------------------------------------------------
//      CREATE NEW TASK (WITH FILE SUPPORT)
//   ------------------------------------------------------------ */
//   const addTaskWithId = async (task) => {
//     try {
//       // ✅ Support for FormData (attachments)
//       const formData = new FormData();
//       formData.append("taskName", task.taskDetails || task.title || "");
//       formData.append("taskDesc", task.remarks || task.description || "");
//       formData.append(
//         "startDate",
//         task.dateOfAssignment || new Date().toISOString().slice(0, 10)
//       );
//       formData.append(
//         "endDate",
//         task.deadline || task.dateOfAssignment || new Date().toISOString().slice(0, 10)
//       );
//       formData.append("assignTo", task.assignedTo || "");
//       formData.append("assignedBy", task.assignedByPerson || "");
//       formData.append("status", task.status || "todo");
//       formData.append("priority", task.priority || "Medium");

//       if (task.attachments?.length) {
//         task.attachments.forEach((file) => {
//           formData.append("attachments", file);
//         });
//       }

//       const saved = await createTask(formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });

//       const mapped = {
//         id: saved.id || Date.now(),
//         taskDetails: saved.taskDesc || task.taskDetails,
//         dateOfAssignment: saved.startDate || task.dateOfAssignment,
//         deadline: saved.endDate || task.deadline,
//         assignedTo: saved.assignTo || task.assignedTo,
//         assignedByPerson: saved.assignedBy || task.assignedByPerson,
//         status: saved.status || task.status,
//         priority: saved.priority || task.priority,
//         attachments: saved.attachments || [],
//       };

//       setTasks((prev) => [...prev, mapped]);
//       return mapped;
//     } catch (err) {
//       console.warn("Create task failed, storing locally", err.message || err);
//       const id = task.id || Date.now();
//       const local = { id, ...task };
//       setTasks((prev) => [...prev, local]);
//       return local;
//     }
//   };

//   /* ------------------------------------------------------------
//      UPDATE TASK (with or without status)
//   ------------------------------------------------------------ */
//   const updateTask = async (id, changes) => {
//     try {
//       if (changes.status && Object.keys(changes).length === 1) {
//         await apiUpdateTaskStatus(id, changes.status);
//         setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
//         return;
//       }

//       const payload = {
//         taskName: changes.taskDetails || changes.title || "",
//         taskDesc: changes.taskDetails || changes.description || "",
//         startDate: changes.dateOfAssignment,
//         endDate: changes.deadline || changes.dateOfAssignment,
//         assignTo: changes.assignedTo,
//         assignedBy: changes.assignedByPerson,
//         status: changes.status || "todo",
//         priority: changes.priority || "Medium",
//       };

//       await apiUpdateTask(id, payload);
//       setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
//     } catch (err) {
//       console.warn("Update task failed, applying locally", err.message || err);
//       setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
//     }
//   };

//   /* ------------------------------------------------------------
//      DELETE TASK
//   ------------------------------------------------------------ */
//   const deleteTask = async (id) => {
//     console.log("Deleting task:", id);
//     try {
//       await apiDeleteTask(id);
//       setTasks((prev) => prev.filter((t) => t.id !== id));
//     } catch (err) {
//       console.warn("Delete task failed:", err.message || err);
//       alert("Failed to delete task. Please try again.");
//     }
//   };

//   /* ------------------------------------------------------------
//      LOCAL STATUS UPDATE HELPERS
//   ------------------------------------------------------------ */
//   const updateTaskStatus = (index, status) => {
//     setTasks((prev) =>
//       prev.map((t, i) => (i === index ? { ...t, status } : t))
//     );
//   };

//   const markCompleted = (index) => updateTaskStatus(index, "COMPLETED");

//   /* ------------------------------------------------------------
//      PROVIDER
//   ------------------------------------------------------------ */
//   return (
//     <TaskContext.Provider
//       value={{
//         tasks,
//         addTask: addTaskWithId,
//         updateTask,
//         updateTaskStatus,
//         markCompleted,
//         deleteTask,
//         userList,
//       }}
//     >
//       <div className="font-[Raleway,sans-serif]">{children}</div>
//     </TaskContext.Provider>
//   );
// }

// /* ------------------------------------------------------------
//    CUSTOM HOOK
// ------------------------------------------------------------ */
// export function useTasks() {
//   return useContext(TaskContext);
// }
