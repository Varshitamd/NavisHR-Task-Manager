// ---------------------------
// Constants
// ---------------------------

const API_BASE = "http://localhost:3001/api";
const USER_KEY = "user";
const TOKEN_KEY = "token";

// ---------------------------
// Helper to get auth headers
// ---------------------------
function authHeader() {
  const token = localStorage.getItem(TOKEN_KEY);
  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

// ---------------------------
// Auth APIs
// ---------------------------

export async function signup(data) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function login(data) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Invalid credentials");
  }

  return res.json(); // { user, token }
}

// ✅ Protected
export async function fetchAllUsers() {
  const res = await fetch(`${API_BASE}/auth/all`, {
    headers: {
      ...authHeader(),
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }
  return res.json();
}

export const getAllUsers = fetchAllUsers;

// ---------------------------
// Local Storage Helpers
// ---------------------------

export function setUser(user, token) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function getUser() {
  const storedUser = localStorage.getItem(USER_KEY);
  try {
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (err) {
    console.error("Invalid JSON in localStorage user:", storedUser);
    return null;
  }
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

// ---------------------------
// Task APIs (All Require JWT)
// ---------------------------

export async function fetchTasks() {
  const res = await fetch(`${API_BASE}/task/all`, {
    headers: {
      ...authHeader(),
    },
  });
  return res.json();
}

export async function fetchMyTasks() {
  const res = await fetch(`${API_BASE}/task/my-tasks`, {
    headers: {
      ...authHeader(),
    },
  });
  return res.json();
}



export async function createTask(task) {
  const res = await fetch(`${API_BASE}/task/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
    },
    body: JSON.stringify(task),
  });
  return res.json();
}

export async function updateTask(id, data) {
  const res = await fetch(`${API_BASE}/task/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateTaskStatus(id, status) {
  const res = await fetch(`${API_BASE}/task/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
    },
    body: JSON.stringify({ status }),
  });
  return res.json();
}

export async function deleteTask(id) {
  const res = await fetch(`${API_BASE}/task/${id}`, {
    method: "DELETE",
    headers: {
      ...authHeader(),
    },
  });

  if (!res.ok) {
    throw new Error("Failed to delete task");
  }

  try {
    return res.json();
  } catch {
    return {};
  }
}
