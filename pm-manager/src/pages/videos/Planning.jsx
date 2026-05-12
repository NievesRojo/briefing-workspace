import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Pencil, ExternalLink, Plus, X } from "lucide-react";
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

const WEEK_ORDER = [];
["April", "May", "June", "July", "August", "September", "October", "November", "December"].forEach(m => {
  [1, 2, 3, 4].forEach(n => WEEK_ORDER.push(`${m} W${n}`));
});

function weekSortKey(w) {
  const idx = WEEK_ORDER.indexOf(w);
  return idx === -1 ? 999 : idx;
}

const inputStyle = {
  background: "var(--bg-elevated)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  fontSize: "0.9rem", padding: "8px 12px", outline: "none",
  fontFamily: "'Inter', sans-serif", width: "100%",
};

// ── Section 1: Ideas & Suggestions ──────────────────────
function IdeasSection() {
  const { ideas, createIdea, updateIdea, deleteIdea } = useVideos();

  const [showAddForm,  setShowAddForm]  = useState(false);
  const [newDesc,      setNewDesc]      = useState("");
  const [newDate,      setNewDate]      = useState("");
  const [saving,       setSaving]       = useState(false);
  const [editingId,    setEditingId]    = useState(null);
  const [editingText,  setEditingText]  = useState("");

  async function handleSave() {
    if (!newDesc.trim()) return;
    setSaving(true);
    try {
      await createIdea({ description: newDesc.trim(), idealDeliveryDate: newDate || null });
      setNewDesc("");
      setNewDate("");
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  }

  function handleStartEdit(idea) {
    setEditingId(idea.id);
    setEditingText(idea.description || "");
  }

  async function handleSaveEdit(id) {
    if (!editingText.trim()) return;
    await updateIdea(id, { description: editingText.trim() });
    setEditingId(null);
  }

  return (
    <div className="card" style={{ padding: "22px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <div className="section-title">Ideas & Suggestions</div>
          <div className="section-value">{ideas.length} idea{ideas.length !== 1 ? "s" : ""}</div>
        </div>
        <button
          className="btn btn-ghost"
          style={{ gap: 4 }}
          onClick={() => setShowAddForm(v => !v)}
        >
          {showAddForm ? <><X size={13} /> Cancel</> : <><Plus size={13} /> Add idea</>}
        </button>
      </div>

      {/* Inline add form */}
      {showAddForm && (
        <div style={{
          background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius-sm)", padding: 16, marginBottom: 16,
          display: "flex", flexDirection: "column", gap: 10,
        }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 2 }}>
            New Idea
          </div>
          <textarea
            autoFocus
            value={newDesc}
            onChange={e => setNewDesc(e.target.value)}
            placeholder="Describe the idea…"
            rows={3}
            style={{ ...inputStyle, resize: "vertical" }}
            onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
            onBlur={e => e.target.style.borderColor = "var(--border)"}
          />
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", marginBottom: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Ideal Delivery
              </div>
              <input
                type="date"
                value={newDate}
                onChange={e => setNewDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, alignSelf: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => { setShowAddForm(false); setNewDesc(""); setNewDate(""); }}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={!newDesc.trim() || saving}
                style={{ opacity: !newDesc.trim() || saving ? 0.5 : 1 }}
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ideas list */}
      {ideas.length === 0 && !showAddForm ? (
        <div className="empty-state">
          <span>No ideas yet. Add the first one!</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ideas.map(idea => (
            <div
              key={idea.id}
              style={{
                display: "flex", alignItems: "flex-start", gap: 12,
                padding: "12px 14px", borderRadius: "var(--radius-sm)",
                background: "var(--bg-elevated)", border: "1px solid var(--border)",
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                {editingId === idea.id ? (
                  <textarea
                    autoFocus
                    value={editingText}
                    onChange={e => setEditingText(e.target.value)}
                    onBlur={() => handleSaveEdit(idea.id)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSaveEdit(idea.id); } if (e.key === "Escape") setEditingId(null); }}
                    rows={2}
                    style={{ ...inputStyle, resize: "none", fontSize: 13 }}
                  />
                ) : (
                  <div
                    onClick={() => handleStartEdit(idea)}
                    style={{ fontSize: 13, lineHeight: 1.5, color: "var(--text-primary)", cursor: "text" }}
                    title="Click to edit"
                  >
                    {idea.description || <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No description</span>}
                  </div>
                )}
                {idea.idealDeliveryDate && (
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                    Target: {idea.idealDeliveryDate}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                <button
                  onClick={() => handleStartEdit(idea)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4, display: "flex" }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
                  onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                  title="Edit"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => deleteIdea(idea.id)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4, display: "flex" }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
                  onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Section 2: Release Notes Schedule ───────────────────
function ReleaseScheduleSection() {
  const { videos } = useVideos();
  const navigate = useNavigate();
  const [showFormModal,    setShowFormModal]    = useState(false);
  const [formDefaultValues, setFormDefaultValues] = useState({});

  const weeklyGroups = useMemo(() => {
    const groups = {};
    videos
      .filter(v => v.postingWeek)
      .forEach(v => {
        if (!groups[v.postingWeek]) groups[v.postingWeek] = [];
        groups[v.postingWeek].push(v);
      });
    return Object.entries(groups)
      .sort((a, b) => weekSortKey(a[0]) - weekSortKey(b[0]));
  }, [videos]);

  function openFormForWeek(week) {
    setFormDefaultValues({ postingWeek: week });
    setShowFormModal(true);
  }

  return (
    <div className="card" style={{ padding: "22px 24px" }}>
      <div style={{ marginBottom: 18 }}>
        <div className="section-title">Release Notes Schedule</div>
        <div className="section-value">Videos by posting week</div>
      </div>

      {weeklyGroups.length === 0 ? (
        <div className="empty-state">
          <span>No videos have a posting week assigned yet.</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {weeklyGroups.map(([week, weekVideos]) => (
            <div key={week} style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{
                fontFamily: "'IBM Plex Mono', monospace", fontSize: 12,
                color: "var(--text-label)", letterSpacing: "0.08em", textTransform: "uppercase",
                minWidth: 110, paddingTop: 3,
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
                <button
                  onClick={() => openFormForWeek(week)}
                  style={{
                    background: "none", border: "1px dashed var(--border)",
                    borderRadius: 4, cursor: "pointer",
                    color: "var(--text-muted)", fontSize: 11,
                    fontFamily: "'IBM Plex Mono', monospace",
                    padding: "3px 10px", letterSpacing: "0.03em",
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border-strong)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
                >
                  + Add slot
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showFormModal && (
        <VideoFormModal
          defaultValues={formDefaultValues}
          onClose={() => { setShowFormModal(false); setFormDefaultValues({}); }}
        />
      )}
    </div>
  );
}

// ── Section 3: Useful Links ──────────────────────────────
function UsefulLinksSection() {
  const { usefulLinks, createLink, updateLink, deleteLink } = useVideos();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel,    setNewLabel]    = useState("");
  const [newUrl,      setNewUrl]      = useState("");
  const [saving,      setSaving]      = useState(false);
  const [editingId,   setEditingId]   = useState(null);
  const [editLabel,   setEditLabel]   = useState("");
  const [editUrl,     setEditUrl]     = useState("");

  async function handleSave() {
    if (!newLabel.trim() || !newUrl.trim()) return;
    setSaving(true);
    try {
      await createLink({ label: newLabel.trim(), url: newUrl.trim() });
      setNewLabel("");
      setNewUrl("");
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(link) {
    setEditingId(link.id);
    setEditLabel(link.label || "");
    setEditUrl(link.url || "");
  }

  async function saveEdit(id) {
    await updateLink(id, { label: editLabel.trim(), url: editUrl.trim() });
    setEditingId(null);
  }

  return (
    <div className="card" style={{ padding: "22px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <div className="section-title">Useful Links</div>
          <div className="section-value">{usefulLinks.length} link{usefulLinks.length !== 1 ? "s" : ""}</div>
        </div>
        <button
          className="btn btn-ghost"
          style={{ gap: 4 }}
          onClick={() => setShowAddForm(v => !v)}
        >
          {showAddForm ? <><X size={13} /> Cancel</> : <><Plus size={13} /> Add link</>}
        </button>
      </div>

      {/* Inline add form */}
      {showAddForm && (
        <div style={{
          background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius-sm)", padding: 16, marginBottom: 16,
          display: "flex", flexDirection: "column", gap: 10,
        }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            New Link
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", marginBottom: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>Label</div>
              <input
                autoFocus
                type="text"
                value={newLabel}
                onChange={e => setNewLabel(e.target.value)}
                placeholder="e.g. Brand Guidelines"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </div>
            <div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-label)", marginBottom: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>URL</div>
              <input
                type="url"
                value={newUrl}
                onChange={e => setNewUrl(e.target.value)}
                placeholder="https://…"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => { setShowAddForm(false); setNewLabel(""); setNewUrl(""); }}>Cancel</button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!newLabel.trim() || !newUrl.trim() || saving}
              style={{ opacity: !newLabel.trim() || !newUrl.trim() || saving ? 0.5 : 1 }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}

      {/* Links list */}
      {usefulLinks.length === 0 && !showAddForm ? (
        <div className="empty-state">
          <span>No links saved yet.</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {usefulLinks.map(link => (
            <div
              key={link.id}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: "var(--radius-sm)",
                borderBottom: "1px solid var(--border)",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {editingId === link.id ? (
                <>
                  <input
                    autoFocus
                    type="text"
                    value={editLabel}
                    onChange={e => setEditLabel(e.target.value)}
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <input
                    type="url"
                    value={editUrl}
                    onChange={e => setEditUrl(e.target.value)}
                    style={{ ...inputStyle, flex: 2 }}
                  />
                  <button className="btn btn-primary" style={{ padding: "5px 12px", fontSize: 12 }} onClick={() => saveEdit(link.id)}>Save</button>
                  <button className="btn btn-ghost" style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ flex: 1, fontSize: 13, color: "var(--blue)", textDecoration: "none", display: "flex", alignItems: "center", gap: 5 }}
                    onMouseEnter={e => e.currentTarget.style.textDecoration = "underline"}
                    onMouseLeave={e => e.currentTarget.style.textDecoration = "none"}
                  >
                    {link.label || link.url}
                    <ExternalLink size={11} style={{ opacity: 0.6 }} />
                  </a>
                  <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "'IBM Plex Mono', monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 200 }}>
                    {link.url}
                  </span>
                  <button
                    onClick={() => startEdit(link)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4, display: "flex" }}
                    onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
                    onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => deleteLink(link.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4, display: "flex" }}
                    onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
                    onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────
export default function Planning() {
  const { loading } = useVideos();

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
        <div className="heading-serif" style={{ lineHeight: 1 }}>Planning</div>
      </div>

      <IdeasSection />
      <ReleaseScheduleSection />
      <UsefulLinksSection />

    </div>
  );
}
