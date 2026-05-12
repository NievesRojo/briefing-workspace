import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from "lucide-react";
import { useVideos } from "../../context/VideosContext";
import VideoFormModal from "../../components/VideoFormModal";

// ── Constants ────────────────────────────────────────────
const STATUS_CONFIG = {
  "Posted":           { color: "var(--green)",   bg: "rgba(74,222,128,0.12)" },
  "In development":   { color: "var(--blue)",    bg: "rgba(96,165,250,0.12)" },
  "Delayed":          { color: "var(--red)",     bg: "rgba(239,68,68,0.12)" },
  "Feedback":         { color: "var(--gold)",    bg: "rgba(240,180,41,0.12)" },
  "In drive":         { color: "var(--purple)",  bg: "rgba(167,139,250,0.12)" },
  "Change requested": { color: "#ec4899",        bg: "rgba(236,72,153,0.12)" },
};

const PRIORITY_COLOR = {
  "Very Low": "var(--text-muted)",
  "Low":      "var(--text-muted)",
  "Medium":   "var(--gold)",
  "High":     "var(--red)",
};

const STATUS_LIST   = ["Posted", "In development", "Delayed", "Feedback", "In drive", "Change requested"];
const PRIORITY_LIST = ["Very Low", "Low", "Medium", "High"];
const TYPE_LIST     = ["Social Media", "Internal Training", "Internal Promotion", "Mix"];

const PRIORITY_SORT_ORDER = { "High": 0, "Medium": 1, "Low": 2, "Very Low": 3 };

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];

// ── Shared badge components ──────────────────────────────
function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { color: "var(--text-muted)", bg: "rgba(255,255,255,0.06)" };
  return (
    <span style={{
      fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
      padding: "2px 8px", borderRadius: 4,
      color: cfg.color, background: cfg.bg,
      letterSpacing: "0.04em", whiteSpace: "nowrap",
    }}>
      {status || "—"}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const color = PRIORITY_COLOR[priority] || "var(--text-muted)";
  return (
    <span style={{
      fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
      padding: "2px 8px", borderRadius: 4,
      color, background: "rgba(255,255,255,0.06)",
      letterSpacing: "0.04em",
    }}>
      {priority || "—"}
    </span>
  );
}

// ── Shared styles ─────────────────────────────────────────
const inputStyle = {
  background: "var(--bg-elevated)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  fontSize: "0.9rem", padding: "7px 10px", outline: "none",
  fontFamily: "'Inter', sans-serif",
};

const selectStyle = {
  ...inputStyle, colorScheme: "dark", cursor: "pointer",
};

// ── List View ────────────────────────────────────────────
function ListView({ videos }) {
  const navigate = useNavigate();
  const [filterType,     setFilterType]     = useState("All");
  const [filterStatus,   setFilterStatus]   = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [search,         setSearch]         = useState("");
  const [sortKey,        setSortKey]        = useState("name");
  const [sortDir,        setSortDir]        = useState("asc");

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const filtered = useMemo(() => {
    let list = [...videos];
    if (filterType     !== "All") list = list.filter(v => v.type     === filterType);
    if (filterStatus   !== "All") list = list.filter(v => v.status   === filterStatus);
    if (filterPriority !== "All") list = list.filter(v => v.priority === filterPriority);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(v =>
        (v.name        || "").toLowerCase().includes(q) ||
        (v.requestedBy || "").toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") {
        cmp = (a.name || "").localeCompare(b.name || "");
      } else if (sortKey === "dueDate") {
        if (!a.dueDate && !b.dueDate) cmp = 0;
        else if (!a.dueDate) cmp = 1;
        else if (!b.dueDate) cmp = -1;
        else cmp = new Date(a.dueDate) - new Date(b.dueDate);
      } else if (sortKey === "priority") {
        cmp = (PRIORITY_SORT_ORDER[a.priority] ?? 99) - (PRIORITY_SORT_ORDER[b.priority] ?? 99);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [videos, filterType, filterStatus, filterPriority, search, sortKey, sortDir]);

  function SortIcon({ col }) {
    if (sortKey !== col) return <span style={{ opacity: 0.3, marginLeft: 4 }}>↕</span>;
    return sortDir === "asc"
      ? <ChevronUp size={12} style={{ marginLeft: 4, verticalAlign: "middle" }} />
      : <ChevronDown size={12} style={{ marginLeft: 4, verticalAlign: "middle" }} />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Filter Bar */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search videos…"
          style={{ ...inputStyle, minWidth: 200 }}
        />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={selectStyle}>
          <option value="All">All Types</option>
          {TYPE_LIST.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={selectStyle}>
          <option value="All">All Statuses</option>
          {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={selectStyle}>
          <option value="All">All Priorities</option>
          {PRIORITY_LIST.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-muted)", marginLeft: "auto" }}>
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div className="empty-state" style={{ padding: 48 }}>
            <span>No videos match the current filters.</span>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-elevated)" }}>
                {[
                  { key: "name",     label: "Name" },
                  { key: "type",     label: "Type",         noSort: true },
                  { key: "req",      label: "Requested By", noSort: true },
                  { key: "priority", label: "Priority" },
                  { key: "status",   label: "Status",       noSort: true },
                  { key: "dueDate",  label: "Due Date" },
                  { key: "week",     label: "Posting Week", noSort: true },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => !col.noSort && toggleSort(col.key)}
                    style={{
                      textAlign: "left", padding: "11px 14px",
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
                      color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase",
                      cursor: col.noSort ? "default" : "pointer",
                      userSelect: "none",
                    }}
                  >
                    {col.label}
                    {!col.noSort && <SortIcon col={col.key} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(video => (
                <tr
                  key={video.id}
                  onClick={() => navigate(`/videos/${video.id}`)}
                  style={{ cursor: "pointer", borderBottom: "1px solid var(--border)" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "10px 14px", fontSize: 13, fontWeight: 500, maxWidth: 220 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {video.name}
                    </div>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <span className="chip" style={{ fontSize: 11 }}>{video.type || "—"}</span>
                  </td>
                  <td style={{ padding: "10px 14px", fontSize: 12, color: "var(--text-secondary)" }}>
                    {video.requestedBy || "—"}
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <PriorityBadge priority={video.priority} />
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <StatusBadge status={video.status} />
                  </td>
                  <td style={{ padding: "10px 14px", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "var(--text-secondary)" }}>
                    {video.dueDate || "—"}
                  </td>
                  <td style={{ padding: "10px 14px", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-muted)" }}>
                    {video.postingWeek || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Calendar View ────────────────────────────────────────
function CalendarView({ videos }) {
  const navigate = useNavigate();
  const today = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  // Build calendar days
  const days = useMemo(() => {
    const firstDay  = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    // leading blanks
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [year, month]);

  // Map date strings to videos
  const videosByDate = useMemo(() => {
    const map = {};
    videos.forEach(v => {
      if (!v.dueDate) return;
      const d = new Date(v.dueDate + "T00:00:00");
      if (d.getFullYear() !== year || d.getMonth() !== month) return;
      const day = d.getDate();
      if (!map[day]) map[day] = [];
      map[day].push(v);
    });
    return map;
  }, [videos, year, month]);

  const isToday = (day) =>
    day && today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Navigation */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={prevMonth} className="btn btn-ghost" style={{ padding: "6px 10px" }}>
          <ChevronLeft size={16} />
        </button>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 14, fontWeight: 500, minWidth: 160, textAlign: "center" }}>
          {MONTHS[month]} {year}
        </div>
        <button onClick={nextMonth} className="btn btn-ghost" style={{ padding: "6px 10px" }}>
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Grid */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {/* Day headers */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "1px solid var(--border)" }}>
          {DAYS_OF_WEEK.map(d => (
            <div key={d} style={{
              padding: "10px 0", textAlign: "center",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
              color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase",
              borderRight: "1px solid var(--border)",
            }}>
              {d}
            </div>
          ))}
        </div>
        {/* Weeks */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
          {days.map((day, idx) => {
            const cellVideos = day ? (videosByDate[day] || []) : [];
            const show = cellVideos.slice(0, 3);
            const more = cellVideos.length - 3;
            return (
              <div
                key={idx}
                style={{
                  minHeight: 90,
                  padding: "6px 8px",
                  borderRight: "1px solid var(--border)",
                  borderBottom: "1px solid var(--border)",
                  background: isToday(day) ? "rgba(96,165,250,0.05)" : "transparent",
                  verticalAlign: "top",
                }}
              >
                {day && (
                  <>
                    <div style={{
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: 12,
                      color: isToday(day) ? "var(--blue)" : "var(--text-secondary)",
                      fontWeight: isToday(day) ? 700 : 400,
                      marginBottom: 4,
                    }}>
                      {day}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {show.map(v => {
                        const cfg = STATUS_CONFIG[v.status] || { color: "var(--text-muted)", bg: "rgba(255,255,255,0.06)" };
                        return (
                          <div
                            key={v.id}
                            onClick={() => navigate(`/videos/${v.id}`)}
                            title={v.name}
                            style={{
                              fontSize: 10, fontFamily: "'IBM Plex Mono', monospace",
                              padding: "1px 5px", borderRadius: 3,
                              color: cfg.color, background: cfg.bg,
                              cursor: "pointer", overflow: "hidden",
                              textOverflow: "ellipsis", whiteSpace: "nowrap",
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
                            onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                          >
                            {v.name}
                          </div>
                        );
                      })}
                      {more > 0 && (
                        <div style={{ fontSize: 9, fontFamily: "'IBM Plex Mono', monospace", color: "var(--text-muted)", marginTop: 1 }}>
                          +{more} more
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Kanban View ──────────────────────────────────────────
function KanbanView({ videos }) {
  const navigate   = useNavigate();
  const { updateVideo } = useVideos();
  const [draggingId, setDraggingId] = useState(null);

  function handleDragStart(e, videoId) {
    setDraggingId(videoId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  function handleDrop(e, newStatus) {
    e.preventDefault();
    if (draggingId == null) return;
    const video = videos.find(v => v.id === draggingId);
    if (video && video.status !== newStatus) {
      updateVideo(draggingId, { status: newStatus });
    }
    setDraggingId(null);
  }

  return (
    <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 8 }}>
      {STATUS_LIST.map(status => {
        const cfg = STATUS_CONFIG[status];
        const col = videos.filter(v => v.status === status);
        return (
          <div
            key={status}
            onDragOver={handleDragOver}
            onDrop={e => handleDrop(e, status)}
            style={{
              flex: "0 0 260px", display: "flex", flexDirection: "column",
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
            }}
          >
            {/* Column header */}
            <div style={{
              padding: "12px 14px", borderBottom: "1px solid var(--border)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              borderTop: `3px solid ${cfg.color}`,
            }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: cfg.color, letterSpacing: "0.06em" }}>
                {status}
              </span>
              <span style={{
                fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
                padding: "1px 7px", borderRadius: 99,
                color: cfg.color, background: cfg.bg,
              }}>
                {col.length}
              </span>
            </div>

            {/* Cards */}
            <div style={{ overflowY: "auto", maxHeight: 600, padding: "8px", display: "flex", flexDirection: "column", gap: 8 }}>
              {col.length === 0 && (
                <div style={{ padding: "16px 8px", textAlign: "center", fontSize: 12, color: "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace" }}>
                  Drop here
                </div>
              )}
              {col.map(video => (
                <div
                  key={video.id}
                  draggable
                  onDragStart={e => handleDragStart(e, video.id)}
                  onClick={() => navigate(`/videos/${video.id}`)}
                  style={{
                    background: "var(--bg-elevated)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)", padding: "12px 12px 10px",
                    cursor: "grab", opacity: draggingId === video.id ? 0.4 : 1,
                    transition: "opacity 0.15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border-strong)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
                >
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    {video.name}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    {video.type && (
                      <span className="chip" style={{ fontSize: 10 }}>{video.type}</span>
                    )}
                    <PriorityBadge priority={video.priority} />
                  </div>
                  {video.dueDate && (
                    <div style={{
                      marginTop: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 10,
                      color: "var(--text-muted)",
                    }}>
                      Due: {video.dueDate}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────
export default function Schedule() {
  const { videos, loading } = useVideos();
  const [tab,           setTab]           = useState("List");
  const [showFormModal, setShowFormModal] = useState(false);

  const tabs = ["List", "Calendar", "Kanban"];

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 13 }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1px solid var(--border)", paddingBottom: 20 }}>
        <div>
          <div className="label" style={{ marginBottom: 6 }}>Video Management</div>
          <div className="heading-serif" style={{ lineHeight: 1 }}>Schedule</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowFormModal(true)}>
          + New Video
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              padding: "8px 18px", fontSize: 13, fontFamily: "'Inter', sans-serif",
              color: tab === t ? "var(--text-primary)" : "var(--text-muted)",
              borderBottom: tab === t ? "2px solid var(--text-primary)" : "2px solid transparent",
              marginBottom: -1, transition: "color 0.15s",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "List"     && <ListView     videos={videos} />}
      {tab === "Calendar" && <CalendarView videos={videos} />}
      {tab === "Kanban"   && <KanbanView   videos={videos} />}

      {showFormModal && (
        <VideoFormModal onClose={() => setShowFormModal(false)} />
      )}
    </div>
  );
}
