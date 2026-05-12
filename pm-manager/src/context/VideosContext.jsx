import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";

const VideosContext = createContext(null);

export function VideosProvider({ children }) {
  const [videos,       setVideos]      = useState([]);
  const [ideas,        setIdeas]       = useState([]);
  const [usefulLinks,  setUsefulLinks] = useState([]);
  const [loading,      setLoading]     = useState(true);

  // ── Fetch ────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    try {
      const [vRes, iRes, lRes] = await Promise.all([
        fetch("/api/videos"),
        fetch("/api/ideas"),
        fetch("/api/useful_links"),
      ]);
      const [videosData, ideasData, linksData] = await Promise.all([
        vRes.json(), iRes.json(), lRes.json(),
      ]);
      setVideos(videosData);
      setIdeas(ideasData);
      setUsefulLinks(linksData);
    } finally {
      setLoading(false);
    }
  }, []);

  // Targeted re-fetchers — only pull the changed resource
  const fetchVideos      = useCallback(async () => { const r = await fetch("/api/videos");       setVideos(await r.json());      }, []);
  const fetchIdeas       = useCallback(async () => { const r = await fetch("/api/ideas");        setIdeas(await r.json());       }, []);
  const fetchUsefulLinks = useCallback(async () => { const r = await fetch("/api/useful_links"); setUsefulLinks(await r.json()); }, []);

  // Track whether WE are currently writing so we can skip our own echo
  const mutatingRef = useRef(false);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── SSE — live updates from other clients ────────────────
  useEffect(() => {
    const es = new EventSource("/api/events");

    es.addEventListener("change", (e) => {
      // Ignore events we triggered ourselves (optimistic update already applied)
      if (mutatingRef.current) return;
      try {
        const { resource } = JSON.parse(e.data);
        if (resource === "videos")       fetchVideos();
        else if (resource === "ideas")   fetchIdeas();
        else if (resource === "useful_links") fetchUsefulLinks();
      } catch (_) { /* malformed event — ignore */ }
    });

    es.onerror = () => {
      // Browser will auto-reconnect; nothing to do
    };

    return () => es.close();
  }, [fetchVideos, fetchIdeas, fetchUsefulLinks]);

  // Helper: run an async mutation while suppressing our own SSE echo
  const mutate = useCallback(async (fn) => {
    mutatingRef.current = true;
    try {
      return await fn();
    } finally {
      // Give the SSE event a tick to arrive before we clear the flag
      setTimeout(() => { mutatingRef.current = false; }, 200);
    }
  }, []);

  // ── Video mutations ──────────────────────────────────────
  const createVideo = useCallback(async (fields) => mutate(async () => {
    const res = await fetch("/api/videos", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    if (!res.ok) throw new Error(await res.text());
    const video = await res.json();
    setVideos(prev => [...prev, video]);
    return video;
  }), [mutate]);

  const updateVideo = useCallback(async (id, fields) => mutate(async () => {
    setVideos(prev => prev.map(v => v.id === id ? { ...v, ...fields } : v));
    try {
      const res = await fetch(`/api/videos/${id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(fields),
      });
      if (!res.ok) throw new Error(await res.text());
      const video = await res.json();
      setVideos(prev => prev.map(v => v.id === id ? video : v));
      return video;
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  const deleteVideo = useCallback(async (id) => mutate(async () => {
    setVideos(prev => prev.filter(v => v.id !== id));
    try {
      const res = await fetch(`/api/videos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  // ── Comment mutations ────────────────────────────────────
  const addComment = useCallback(async (videoId, { authorName, authorEmail, body }) => mutate(async () => {
    const res = await fetch(`/api/videos/${videoId}/comments`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ authorName, authorEmail, body }),
    });
    if (!res.ok) throw new Error(await res.text());
    const updatedVideo = await res.json();
    setVideos(prev => prev.map(v => v.id === videoId ? updatedVideo : v));
    return updatedVideo;
  }), [mutate]);

  const deleteComment = useCallback(async (videoId, commentId) => mutate(async () => {
    setVideos(prev => prev.map(v =>
      v.id === videoId
        ? { ...v, comments: (v.comments || []).filter(c => c.id !== commentId) }
        : v
    ));
    try {
      const res = await fetch(`/api/videos/${videoId}/comments/${commentId}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  // ── Idea mutations ───────────────────────────────────────
  const createIdea = useCallback(async (fields) => mutate(async () => {
    const res = await fetch("/api/ideas", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    if (!res.ok) throw new Error(await res.text());
    const idea = await res.json();
    setIdeas(prev => [...prev, idea]);
    return idea;
  }), [mutate]);

  const updateIdea = useCallback(async (id, fields) => mutate(async () => {
    setIdeas(prev => prev.map(i => i.id === id ? { ...i, ...fields } : i));
    try {
      const res = await fetch(`/api/ideas/${id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(fields),
      });
      if (!res.ok) throw new Error(await res.text());
      const idea = await res.json();
      setIdeas(prev => prev.map(i => i.id === id ? idea : i));
      return idea;
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  const deleteIdea = useCallback(async (id) => mutate(async () => {
    setIdeas(prev => prev.filter(i => i.id !== id));
    try {
      const res = await fetch(`/api/ideas/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  // ── Useful link mutations ────────────────────────────────
  const createLink = useCallback(async (fields) => mutate(async () => {
    const res = await fetch("/api/useful_links", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(fields),
    });
    if (!res.ok) throw new Error(await res.text());
    const link = await res.json();
    setUsefulLinks(prev => [...prev, link]);
    return link;
  }), [mutate]);

  const updateLink = useCallback(async (id, fields) => mutate(async () => {
    setUsefulLinks(prev => prev.map(l => l.id === id ? { ...l, ...fields } : l));
    try {
      const res = await fetch(`/api/useful_links/${id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(fields),
      });
      if (!res.ok) throw new Error(await res.text());
      const link = await res.json();
      setUsefulLinks(prev => prev.map(l => l.id === id ? link : l));
      return link;
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  const deleteLink = useCallback(async (id) => mutate(async () => {
    setUsefulLinks(prev => prev.filter(l => l.id !== id));
    try {
      const res = await fetch(`/api/useful_links/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
    } catch (err) {
      await fetchAll();
      throw err;
    }
  }), [mutate, fetchAll]);

  return (
    <VideosContext.Provider value={{
      videos, ideas, usefulLinks, loading,
      createVideo, updateVideo, deleteVideo,
      addComment, deleteComment,
      createIdea, updateIdea, deleteIdea,
      createLink, updateLink, deleteLink,
    }}>
      {children}
    </VideosContext.Provider>
  );
}

export function useVideos() {
  return useContext(VideosContext);
}
