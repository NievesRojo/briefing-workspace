import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Pencil, Trash2, ArrowLeft, Check, X, Send } from "lucide-react";
import { useVideos } from "../../context/VideosContext";
import { useApp }    from "../../context/AppContext";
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
const APPROVAL_LIST = ["Approved", "Pending"];

const inputStyle = {
  background: "var(--bg-elevated)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  fontSize: "0.9rem", padding: "7px 10px", outline: "none",
  fontFamily: "'Inter', sans-serif", width: "100%",
};

const selectStyle = {
  ...inputStyle, colorScheme: "dark", cursor: "pointer",
};

// ── Helper: metadata row ─────────────────────────────────
function MetaRow({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{
        fontFamily: "'IBM Plex Mono', monospace", fontSize: 10,
        color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase",
      }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: "var(--text-primary)" }}>
        {children}
      </div>
    </div>
  );
}

// ── Checklist row ────────────────────────────────────────
function StageCheckbox({ label, checked, onChange }) {
  return (
    <label style={{
      display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
      padding: "10px 0", borderBottom: "1px solid var(--border)",
    }}>
      <div
        onClick={onChange}
        style={{
          width: 18, height: 18, borderRadius: 4, border: `2px solid ${checked ? "var(--green)" : "var(--border)"}`,
          background: checked ? "rgba(74,222,128,0.15)" : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", flexShrink: 0, transition: "all 0.12s",
        }}
      >
        {checked && <Check size={11} style={{ color: "var(--green)" }} />}
      </div>
      <span style={{
        fontSize: 13, color: checked ? "var(--text-secondary)" : "var(--text-primary)",
        textDecoration: checked ? "line-through" : "none",
        fontFamily: "'Inter', sans-serif",
      }}>
        {label}
      </span>
    </label>
  );
}

// ── Comment ──────────────────────────────────────────────
function CommentItem({ comment, onDelete }) {
  const date = comment.createdAt
    ? new Date(comment.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <div style={{ padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginBottom: 5 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>
            {comment.authorName || "Unknown"}
          </span>
          {date && (
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-muted)" }}>
              {date}
            </span>
          )}
        </div>
        <button
          onClick={onDelete}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 2, display: "flex" }}
          onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
          onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
        >
          <Trash2 size={12} />
        </button>
      </div>
      <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--text-secondary)" }}>
        {comment.body}
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────
export default function VideoDetail() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { videos, updateVideo, addComment, deleteComment, loading } = useVideos();
  const { user }     = useApp();

  const video = useMemo(() => videos.find(v => String(v.id) === String(id)), [videos, id]);

  const [editingName,  setEditingName]  = useState(false);
  const [nameValue,    setNameValue]    = useState("");
  const [showModal,    setShowModal]    = useState(false);
  const [commentBody,  setCommentBody]  = useState("");
  const [submitting,   setSubmitting]   = useState(false);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 13 }}>
        Loading…
      </div>
    );
  }

  if (!video) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: 48 }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 14, color: "var(--text-muted)" }}>
          Video not found.
        </div>
        <Link to="/videos/schedule" style={{ color: "var(--blue)", fontSize: 13 }}>
          ← Back to Schedule
        </Link>
      </div>
    );
  }

  const statusCfg  = STATUS_CONFIG[video.status]   || { color: "var(--text-muted)", bg: "rgba(255,255,255,0.06)" };
  const comments   = video.comments || [];

  function startEditName() {
    setNameValue(video.name || "");
    setEditingName(true);
  }

  async function saveNameEdit() {
    if (nameValue.trim() && nameValue.trim() !== video.name) {
      await updateVideo(video.id, { name: nameValue.trim() });
    }
    setEditingName(false);
  }

  async function handleStageToggle(field) {
    await updateVideo(video.id, { [field]: !video[field] });
  }

  async function handleQuickEdit(field, value) {
    await updateVideo(video.id, { [field]: value });
  }

  async function handleAddComment() {
    if (!commentBody.trim()) return;
    setSubmitting(true);
    try {
      await addComment(video.id, {
        authorName:  user?.name  || "Anonymous",
        authorEmail: user?.email || "",
        body:        commentBody.trim(),
      });
      setCommentBody("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>

      {/* Breadcrumb */}
      <div style={{ paddingBottom: 20, borderBottom: "1px solid var(--border)", marginBottom: 28 }}>
        <div className="label" style={{ marginBottom: 6 }}>Video Management</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link
            to="/videos/schedule"
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--text-muted)", textDecoration: "none" }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          >
            <ArrowLeft size={13} /> Schedule
          </Link>
          <span style={{ color: "var(--border-strong)" }}>/</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{video.name}</span>
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24, alignItems: "start" }}>

        {/* ── Left column ─────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

          {/* Name heading */}
          <div>
            {editingName ? (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  autoFocus
                  type="text"
                  value={nameValue}
                  onChange={e => setNameValue(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") saveNameEdit(); if (e.key === "Escape") setEditingName(false); }}
                  style={{
                    ...inputStyle,
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    fontSize: "1.8rem", fontWeight: 700, fontStyle: "italic",
                    lineHeight: 1.2, padding: "6px 10px", flex: 1,
                  }}
                  onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                  onBlur={saveNameEdit}
                />
                <button onClick={saveNameEdit} className="btn btn-primary" style={{ padding: "6px 12px" }}>
                  <Check size={14} />
                </button>
                <button onClick={() => setEditingName(false)} className="btn btn-ghost" style={{ padding: "6px 12px" }}>
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <h1 style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: "2rem", fontWeight: 700, fontStyle: "italic",
                  lineHeight: 1.2, margin: 0, color: "var(--text-primary)", flex: 1,
                }}>
                  {video.name}
                </h1>
                <button
                  onClick={startEditName}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4, marginTop: 6, display: "flex" }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
                  onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                >
                  <Pencil size={14} />
                </button>
              </div>
            )}

            {video.fullTitle && (
              <div style={{ marginTop: 6, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.4 }}>
                {video.fullTitle}
              </div>
            )}
          </div>

          {/* Metadata grid */}
          <div className="card" style={{ padding: "20px 22px" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
              Details
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <MetaRow label="Type">
                {video.type
                  ? <span className="chip" style={{ fontSize: 12 }}>{video.type}</span>
                  : <span style={{ color: "var(--text-muted)" }}>—</span>}
              </MetaRow>
              <MetaRow label="Approval Status">
                {video.approvalStatus || <span style={{ color: "var(--text-muted)" }}>—</span>}
              </MetaRow>
              <MetaRow label="Priority">
                <span style={{ color: PRIORITY_COLOR[video.priority] || "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                  {video.priority || "—"}
                </span>
              </MetaRow>
              <MetaRow label="Status">
                <span style={{
                  fontFamily: "'IBM Plex Mono', monospace", fontSize: 12,
                  color: statusCfg.color, background: statusCfg.bg,
                  padding: "2px 8px", borderRadius: 4,
                }}>
                  {video.status || "—"}
                </span>
              </MetaRow>
              <MetaRow label="Start Production Date">
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                  {video.startProductionDate || "—"}
                </span>
              </MetaRow>
              <MetaRow label="Due Date">
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                  {video.dueDate || "—"}
                </span>
              </MetaRow>
              <MetaRow label="Posting Week">
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                  {video.postingWeek || "—"}
                </span>
              </MetaRow>
              <MetaRow label="Requested By">
                {video.requestedBy || <span style={{ color: "var(--text-muted)" }}>—</span>}
              </MetaRow>
            </div>

            {/* Sources */}
            {video.sources && video.sources.length > 0 && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
                  Sources
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {video.sources.map((src, i) => (
                    <a
                      key={i}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 12, color: "var(--blue)", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      onMouseEnter={e => e.currentTarget.style.textDecoration = "underline"}
                      onMouseLeave={e => e.currentTarget.style.textDecoration = "none"}
                    >
                      {src}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Production stage checklist */}
          <div className="card" style={{ padding: "20px 22px" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>
              Production Stages
            </div>
            <StageCheckbox
              label="Pre-production"
              checked={!!video.preProduction}
              onChange={() => handleStageToggle("preProduction")}
            />
            <StageCheckbox
              label="Production"
              checked={!!video.production}
              onChange={() => handleStageToggle("production")}
            />
            <StageCheckbox
              label="Post-production"
              checked={!!video.postProduction}
              onChange={() => handleStageToggle("postProduction")}
            />
          </div>

          {/* Comments */}
          <div className="card" style={{ padding: "20px 22px" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>
              Comments ({comments.length})
            </div>

            {comments.length === 0 ? (
              <div style={{ padding: "16px 0", textAlign: "center", fontSize: 12, color: "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace" }}>
                No comments yet.
              </div>
            ) : (
              <div>
                {comments.map(c => (
                  <CommentItem
                    key={c.id}
                    comment={c}
                    onDelete={() => deleteComment(video.id, c.id)}
                  />
                ))}
              </div>
            )}

            {/* New comment */}
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              <textarea
                value={commentBody}
                onChange={e => setCommentBody(e.target.value)}
                placeholder="Write a comment…"
                rows={3}
                style={{ ...inputStyle, resize: "vertical" }}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  className="btn btn-primary"
                  onClick={handleAddComment}
                  disabled={!commentBody.trim() || submitting}
                  style={{ opacity: !commentBody.trim() || submitting ? 0.5 : 1, gap: 6, display: "flex", alignItems: "center" }}
                >
                  <Send size={13} />
                  {submitting ? "Posting…" : "Post Comment"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right column ────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, position: "sticky", top: 24 }}>

          {/* Status badge */}
          <div className="card" style={{ padding: "18px 20px" }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
              Status
            </div>
            <div style={{
              display: "inline-block",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: 14, letterSpacing: "0.06em",
              padding: "8px 16px", borderRadius: 6,
              color: statusCfg.color, background: statusCfg.bg,
              border: `1px solid ${statusCfg.color}40`,
            }}>
              {video.status || "No status"}
            </div>
          </div>

          {/* Quick edit panel */}
          <div className="card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Quick Edit
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-label)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Status</div>
              <select
                value={video.status || ""}
                onChange={e => handleQuickEdit("status", e.target.value)}
                style={selectStyle}
              >
                <option value="">— None —</option>
                {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-label)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Priority</div>
              <select
                value={video.priority || ""}
                onChange={e => handleQuickEdit("priority", e.target.value)}
                style={selectStyle}
              >
                <option value="">— None —</option>
                {PRIORITY_LIST.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-label)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Approval</div>
              <select
                value={video.approvalStatus || ""}
                onChange={e => handleQuickEdit("approvalStatus", e.target.value)}
                style={selectStyle}
              >
                <option value="">— None —</option>
                {APPROVAL_LIST.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button
              className="btn btn-primary"
              onClick={() => setShowModal(true)}
              style={{ width: "100%", justifyContent: "center" }}
            >
              <Pencil size={13} style={{ marginRight: 6 }} /> Edit Video
            </button>
            <Link
              to="/videos/schedule"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                padding: "9px 14px", borderRadius: "var(--radius-sm)",
                background: "transparent", border: "1px solid var(--border)",
                color: "var(--text-secondary)", textDecoration: "none", fontSize: 13,
                fontFamily: "'Inter', sans-serif", cursor: "pointer",
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border-strong)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
            >
              <ArrowLeft size={13} /> Back to Schedule
            </Link>
          </div>
        </div>
      </div>

      {showModal && (
        <VideoFormModal
          video={video}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
