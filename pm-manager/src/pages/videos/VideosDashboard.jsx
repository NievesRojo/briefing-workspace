import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Video, Clock, AlertTriangle } from "lucide-react";
import { useVideos } from "../../context/VideosContext";

// ── Status config ────────────────────────────────────────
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

const STATUS_ORDER = ["Posted", "In development", "Delayed", "Feedback", "In drive", "Change requested"];

// Sorting helper for posting weeks: April W1, April W2 ... June W4
const MONTH_ORDER = { April: 0, May: 1, June: 2, July: 3, August: 4, September: 5, October: 6, November: 7, December: 8 };
function weekSortKey(weekStr) {
  if (!weekStr) return Infinity;
  const parts = weekStr.trim().split(" ");
  if (parts.length < 2) return Infinity;
  const month = parts[0];
  const num   = parseInt(parts[1].replace("W", ""), 10) || 0;
  const monthIdx = MONTH_ORDER[month] ?? 99;
  return monthIdx * 10 + num;
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { color: "var(--text-muted)", bg: "rgba(255,255,255,0.06)" };
  return (
    <span style={{
      fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
      padding: "2px 8px", borderRadius: 4,
      color: cfg.color, background: cfg.bg,
      letterSpacing: "0.04em",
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

export default function VideosDashboard() {
  const { videos, loading } = useVideos();
  const navigate = useNavigate();

  const statusCounts = useMemo(() => {
    const counts = {};
    STATUS_ORDER.forEach(s => { counts[s] = 0; });
    videos.forEach(v => {
      if (v.status && counts[v.status] !== undefined) counts[v.status]++;
    });
    return counts;
  }, [videos]);

  const priorityQueue = useMemo(() => {
    return videos
      .filter(v => (v.priority === "High" || v.priority === "Medium") && v.status !== "Posted")
      .sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      })
      .slice(0, 10);
  }, [videos]);

  const weeklyGroups = useMemo(() => {
    const groups = {};
    videos
      .filter(v => v.status !== "Posted" && v.postingWeek)
      .forEach(v => {
        if (!groups[v.postingWeek]) groups[v.postingWeek] = [];
        groups[v.postingWeek].push(v);
      });
    return Object.entries(groups)
      .sort((a, b) => weekSortKey(a[0]) - weekSortKey(b[0]));
  }, [videos]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 13 }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 22, marginBottom: 4 }}>
        <div className="label" style={{ marginBottom: 6 }}>Video Management</div>
        <div className="heading-serif" style={{ lineHeight: 1 }}>Dashboard</div>
      </div>

      {/* Status Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {STATUS_ORDER.map(status => {
          const cfg = STATUS_CONFIG[status];
          return (
            <div key={status} className="stat-card" style={{ position: "relative", overflow: "hidden" }}>
              <div className="label">{status}</div>
              <div style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 42, fontWeight: 400, lineHeight: 1, letterSpacing: "-0.03em",
                color: cfg.color,
              }}>
                {String(statusCounts[status]).padStart(2, "0")}
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="label" style={{ fontSize: 9 }}>VIDEOS</span>
                <Video size={14} style={{ color: "var(--text-muted)", opacity: 0.5 }} />
              </div>
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0, height: 2,
                background: cfg.color, opacity: 0.4,
              }} />
            </div>
          );
        })}
      </div>

      {/* Priority Queue */}
      <div className="card" style={{ padding: "22px 24px" }}>
        <div className="section-header" style={{ marginBottom: 16 }}>
          <div>
            <div className="section-title">Needs Attention</div>
            <div className="section-value">
              {priorityQueue.length} high/medium priority video{priorityQueue.length !== 1 ? "s" : ""} pending
            </div>
          </div>
          <AlertTriangle size={16} style={{ color: "var(--gold)", opacity: 0.7 }} />
        </div>

        {priorityQueue.length === 0 ? (
          <div className="empty-state">
            <Clock size={28} />
            <span>No high/medium priority videos pending.</span>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Name", "Type", "Priority", "Status", "Due Date"].map(col => (
                  <th key={col} style={{
                    textAlign: "left", padding: "0 12px 10px 0",
                    fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
                    color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase",
                  }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {priorityQueue.map(video => (
                <tr
                  key={video.id}
                  onClick={() => navigate(`/videos/${video.id}`)}
                  style={{ cursor: "pointer", borderBottom: "1px solid var(--border)" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "10px 12px 10px 0", fontSize: 13, fontWeight: 500, color: "var(--text-primary)", maxWidth: 240 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {video.name}
                    </div>
                  </td>
                  <td style={{ padding: "10px 12px 10px 0" }}>
                    <span className="chip" style={{ fontSize: 11 }}>{video.type || "—"}</span>
                  </td>
                  <td style={{ padding: "10px 12px 10px 0" }}>
                    <PriorityBadge priority={video.priority} />
                  </td>
                  <td style={{ padding: "10px 12px 10px 0" }}>
                    <StatusBadge status={video.status} />
                  </td>
                  <td style={{ padding: "10px 0", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "var(--text-secondary)" }}>
                    {video.dueDate || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Weekly Digest */}
      <div className="card" style={{ padding: "22px 24px" }}>
        <div style={{ marginBottom: 18 }}>
          <div className="section-title">Weekly Digest</div>
          <div className="section-value">Upcoming posting schedule</div>
        </div>

        {weeklyGroups.length === 0 ? (
          <div className="empty-state">
            <Clock size={28} />
            <span>No videos scheduled for upcoming weeks.</span>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {weeklyGroups.map(([week, weekVideos]) => (
              <div key={week} style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                <div style={{
                  fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
                  color: "var(--text-label)", letterSpacing: "0.08em", textTransform: "uppercase",
                  minWidth: 100, paddingTop: 4,
                }}>
                  {week}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, flex: 1 }}>
                  {weekVideos.map(v => {
                    const cfg = STATUS_CONFIG[v.status] || { color: "var(--text-muted)", bg: "rgba(255,255,255,0.06)" };
                    return (
                      <span
                        key={v.id}
                        onClick={() => navigate(`/videos/${v.id}`)}
                        style={{
                          fontFamily: "'IBM Plex Mono', monospace", fontSize: 11,
                          padding: "3px 10px", borderRadius: 4,
                          color: cfg.color, background: cfg.bg,
                          cursor: "pointer", letterSpacing: "0.03em",
                          border: `1px solid ${cfg.color}30`,
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = "0.75"}
                        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                      >
                        {v.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
