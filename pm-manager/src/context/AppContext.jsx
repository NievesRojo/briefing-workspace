import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user,          setUserState]   = useState(null);
  const [teamMembers,   setTeamMembers] = useState([]);
  const [tasks,         setTasks]       = useState([]);
  const [projects,      setProjects]    = useState([]);
  const [assets,        setAssets]      = useState([]);
  const [loading,       setLoading]     = useState(true);
  const [deletionQueue, setDeletionQueue] = useState([]);

  // Stable refs so deletion callbacks don't need tasks/projects as deps
  const tasksRef    = useRef([]);
  const projectsRef = useRef([]);
  useEffect(() => { tasksRef.current    = tasks;    }, [tasks]);
  useEffect(() => { projectsRef.current = projects; }, [projects]);

  // ── Fetch ────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    try {
      const authUser = (() => { try { return JSON.parse(localStorage.getItem("cb_auth_user") || "null"); } catch { return null; } })();
      const isAdmin  = authUser?.role === "Admin";
      const [allRes, tRes, pRes, aRes] = await Promise.all([
        fetch(isAdmin ? `/api/users?pw=1&requesterId=${authUser.id}` : "/api/users"),
        fetch("/api/tasks"),
        fetch("/api/projects"),
        fetch("/api/assets"),
      ]);
      const [allUsers, tasksData, projectsData, assetsData] = await Promise.all([
        allRes.json(), tRes.json(), pRes.json(), aRes.json(),
      ]);
      // Derive current user from the auth session stored by AuthContext
      try {
        const fullUser = authUser ? (allUsers.find(u => u.id === authUser.id) || authUser) : null;
        setUserState(fullUser);
      } catch { /* ignore */ }
      setTeamMembers(allUsers);
      setTasks(tasksData);
      setProjects(projectsData);
      setAssets(assetsData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Deletion queue helpers ───────────────────────────────
  const undoDeletion = useCallback((key) => {
    setDeletionQueue(prev => {
      const item = prev.find(d => d.key === key);
      if (item) {
        clearTimeout(item.timerId);
        item.restore();
      }
      return prev.filter(d => d.key !== key);
    });
  }, []);

  // Dismiss: fire the API immediately instead of waiting
  const dismissDeletion = useCallback((key) => {
    setDeletionQueue(prev => {
      const item = prev.find(d => d.key === key);
      if (item) {
        clearTimeout(item.timerId);
        item.commit();
      }
      return prev.filter(d => d.key !== key);
    });
  }, []);

  // Keep a stable ref to user so callbacks can read current id without deps
  const userRef = useRef(null);
  useEffect(() => { userRef.current = user; }, [user]);

  // ── User mutations ───────────────────────────────────────
  const updateUser = useCallback(async (fields) => {
    const uid = userRef.current?.id;
    const res  = await fetch("/api/users/me", {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ ...fields, id: uid }),
    });
    if (!res.ok) throw new Error(await res.text());
    const updated = await res.json();
    setUserState(updated);
    return updated;
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const uid = userRef.current?.id;
    const res = await fetch("/api/users/me/password", {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ id: uid, currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Password change failed.");
    return data;
  }, []);

  // ── Team mutations ───────────────────────────────────────
  const updateMember = useCallback(async (id, fields) => {
    const res  = await fetch(`/api/users/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    if (!res.ok) throw new Error(await res.text());
    const updated = await res.json();
    setTeamMembers(prev => prev.map(m => m.id === id ? updated : m));
    if (id === userRef.current?.id) setUserState(updated);
    return updated;
  }, []);

  const createMember = useCallback(async (fields) => {
    const res  = await fetch("/api/users", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    if (!res.ok) { const d = await res.json(); throw new Error(d.error || "Failed to create member."); }
    const created = await res.json();
    setTeamMembers(prev => [...prev, created]);
    return created;
  }, []);

  // ── Task mutations ───────────────────────────────────────
  const createTask = useCallback(async (fields) => {
    const res  = await fetch("/api/tasks", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    const task = await res.json();
    setTasks(prev => [...prev, task]);
    return task;
  }, []);

  const updateTask = useCallback(async (id, fields) => {
    const res  = await fetch(`/api/tasks/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    const task = await res.json();
    setTasks(prev => prev.map(t => t.id === id ? task : t));
    return task;
  }, []);

  const deleteTask = useCallback((id) => {
    const task = tasksRef.current.find(t => t.id === id);
    if (!task) return;
    setTasks(prev => prev.filter(t => t.id !== id));

    const key = `task-${id}`;
    const commit = () => fetch(`/api/tasks/${id}`, { method: "DELETE" });
    const timerId = setTimeout(() => {
      commit();
      setDeletionQueue(prev => prev.filter(d => d.key !== key));
    }, 5000);

    setDeletionQueue(prev => [...prev, {
      key,
      label: task.title,
      type: "task",
      timerId,
      commit,
      restore: () => setTasks(prev => [...prev, task].sort((a, b) => a.id - b.id)),
    }]);
  }, []);

  // ── Project mutations ────────────────────────────────────
  const createProject = useCallback(async (fields) => {
    const res = await fetch("/api/projects", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    const project = await res.json();
    setProjects(prev => [...prev, project]);
    return project;
  }, []);

  const updateProject = useCallback(async (id, fields) => {
    const res = await fetch(`/api/projects/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    const project = await res.json();
    setProjects(prev => prev.map(p => p.id === id ? project : p));
    return project;
  }, []);

  const deleteProject = useCallback((id, { withTasks = false, projectName = "" } = {}) => {
    const project = projectsRef.current.find(p => p.id === id);
    if (!project) return;

    const deletedTasks = withTasks
      ? tasksRef.current.filter(t => t.project === projectName)
      : [];

    if (withTasks) setTasks(prev => prev.filter(t => t.project !== projectName));
    setProjects(prev => prev.filter(p => p.id !== id));

    const key = `project-${id}`;
    const commit = () => {
      deletedTasks.forEach(t => fetch(`/api/tasks/${t.id}`, { method: "DELETE" }));
      fetch(`/api/projects/${id}`, { method: "DELETE" });
    };
    const timerId = setTimeout(() => {
      commit();
      setDeletionQueue(prev => prev.filter(d => d.key !== key));
    }, 5000);

    setDeletionQueue(prev => [...prev, {
      key,
      label: project.name,
      type: "project",
      timerId,
      commit,
      restore: () => {
        setProjects(prev => [...prev, project].sort((a, b) => a.id - b.id));
        if (deletedTasks.length) {
          setTasks(prev => [...prev, ...deletedTasks].sort((a, b) => a.id - b.id));
        }
      },
    }]);
  }, []);

  // ── Asset mutations ──────────────────────────────────────
  const uploadAsset = useCallback(async (file, uploaderId) => {
    const form = new FormData();
    form.append("file", file);
    if (uploaderId) form.append("uploaderId", uploaderId);
    const res   = await fetch("/api/assets", { method: "POST", body: form });
    const asset = await res.json();
    setAssets(prev => [...prev, asset]);
    return asset;
  }, []);

  const deleteAsset = useCallback(async (id) => {
    await fetch(`/api/assets/${id}`, { method: "DELETE" });
    setAssets(prev => prev.filter(a => a.id !== id));
  }, []);

  return (
    <AppContext.Provider value={{
      user, teamMembers, tasks, projects, assets, loading,
      updateUser, changePassword,
      updateMember, createMember,
      createTask, updateTask, deleteTask,
      createProject, updateProject, deleteProject,
      uploadAsset, deleteAsset,
      deletionQueue, undoDeletion, dismissDeletion,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
