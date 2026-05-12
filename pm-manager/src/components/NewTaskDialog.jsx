import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Flag, Tag, Clock, FolderOpen, User } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";
import NewProjectDialog from "./NewProjectDialog";

const PRIORITIES   = ["Urgent", "High", "Medium", "Low"];
const PRIORITY_TAG = { Urgent:"tag-red", High:"tag-orange", Medium:"tag-yellow", Low:"tag-gray" };
const PRIORITY_COLOR = { Urgent:"var(--red)", High:"var(--orange)", Medium:"var(--yellow)", Low:"var(--text-muted)" };

function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{
        fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.82rem",
        letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-label)",
      }}>{label}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  background: "var(--bg-elevated)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  fontSize: "1rem", padding: "9px 12px", outline: "none",
  fontFamily: "'Inter', sans-serif", transition: "border-color 0.12s", width: "100%",
};

export default function NewTaskDialog({ onClose }) {
  const { t } = useLang();
  const { projects, teamMembers, createTask } = useApp();

  const [title,         setTitle]         = useState("");
  const [project,       setProject]       = useState("");
  const [showNewProject, setShowNewProject] = useState(false);
  const [assignedTo, setAssignedTo] = useState([]);
  const [priority,   setPriority]   = useState("Medium");
  const [dueDate,    setDueDate]    = useState("");
  const [estHours,   setEstHours]   = useState("");
  const [tagInput,   setTagInput]   = useState("");
  const [tags,       setTags]       = useState([]);
  const [saving,     setSaving]     = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const priorityAnchor = useRef(null);
  const priorityRef    = useRef(null);

  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (!priorityOpen) return;
    function handler(e) {
      if (priorityRef.current && !priorityRef.current.contains(e.target) &&
          priorityAnchor.current && !priorityAnchor.current.contains(e.target)) {
        setPriorityOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [priorityOpen]);

  function addTag(raw) {
    const tag = raw.trim();
    if (!tag || tags.includes(tag)) { setTagInput(""); return; }
    setTags(t => [...t, tag]); setTagInput("");
  }

  function toggleAssignee(id) {
    setAssignedTo(prev =>
      prev.includes(id) ? prev.filter(x => x !== id)
        : prev.length < 3 ? [...prev, id] : prev
    );
  }

  async function submit() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await createTask({
        title: title.trim(),
        project: project || "",
        assignedTo,
        priority,
        dueDate: dueDate || null,
        estimatedHours: estHours !== "" ? Number(estHours) : null,
        tags,
        status: "To do",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  // Priority dropdown position
  const [priPos, setPriPos] = useState({ top: 0, left: 0 });
  useEffect(() => {
    if (!priorityOpen || !priorityAnchor.current) return;
    const r = priorityAnchor.current.getBoundingClientRect();
    setPriPos({ top: r.bottom + 4, left: r.left });
  }, [priorityOpen]);

  return (
    <>
    {createPortal(
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(8,10,9,0.75)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: "100%", maxWidth: 560,
        background: "var(--bg-card)", border: "1px solid var(--border-strong)",
        borderRadius: "var(--radius)", display: "flex", flexDirection: "column",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
      }}>
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 24px", borderBottom: "1px solid var(--border)",
          background: "var(--bg-surface)", borderRadius: "var(--radius) var(--radius) 0 0",
        }}>
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-label)",
          }}>New Task</span>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--text-muted)", display: "flex", padding: 4,
          }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          ><X size={16} /></button>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 24px 20px", display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Title */}
          <Field label="Title">
            <textarea
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
              placeholder="Task title…"
              rows={2}
              style={{
                ...inputStyle, resize: "none",
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: "1.4rem", fontWeight: 700, fontStyle: "italic",
                lineHeight: 1.3, padding: "10px 14px",
              }}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </Field>

          {/* Row: Project + Priority */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Project">
              <select
                value={project}
                onChange={e => {
                  if (e.target.value === "__create__") {
                    setShowNewProject(true);
                    e.target.value = project;
                  } else {
                    setProject(e.target.value);
                  }
                }}
                style={{ ...inputStyle, colorScheme: "dark", cursor: "pointer" }}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              >
                <option value="__create__">+ Create new project</option>
                <option value="__sep__" disabled>──────────</option>
                <option value="">No project</option>
                {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            </Field>

            <Field label="Priority">
              <div ref={priorityAnchor}>
                <button
                  onClick={() => setPriorityOpen(o => !o)}
                  className={`tag ${PRIORITY_TAG[priority]}`}
                  style={{ cursor: "pointer", border: "none", fontSize: "0.9rem", padding: "6px 12px" }}
                >
                  {priority}
                </button>
              </div>
              {priorityOpen && createPortal(
                <div ref={priorityRef} style={{
                  position: "fixed", zIndex: 2100,
                  background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
                  borderRadius: "var(--radius-sm)", overflow: "hidden", minWidth: 140,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.5)", ...priPos,
                }}>
                  {PRIORITIES.map(p => (
                    <button key={p} onClick={() => { setPriority(p); setPriorityOpen(false); }} style={{
                      display: "flex", alignItems: "center", gap: 8, padding: "9px 14px",
                      width: "100%", background: "none", border: "none", cursor: "pointer",
                      borderBottom: "1px solid var(--border)", color: "var(--text-primary)",
                      fontFamily: "inherit",
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem", color: PRIORITY_COLOR[p] }}>{p}</span>
                      {p === priority && <span style={{ marginLeft: "auto", color: "var(--green)", fontSize: 12 }}>✓</span>}
                    </button>
                  ))}
                </div>,
                document.body
              )}
            </Field>
          </div>

          {/* Row: Assignee + Due date */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Assignee">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", minHeight: 36 }}>
                {teamMembers.map(m => {
                  const sel = assignedTo.includes(m.id);
                  const dis = !sel && assignedTo.length >= 3;
                  return (
                    <div key={m.id} title={m.name} onClick={() => !dis && toggleAssignee(m.id)}
                      className="avatar avatar-sm"
                      style={{
                        background: sel ? m.color + "33" : m.color + "11",
                        color: m.color,
                        border: `1px solid ${sel ? m.color + "66" : m.color + "22"}`,
                        cursor: dis ? "default" : "pointer",
                        opacity: dis ? 0.35 : 1,
                        outline: sel ? `2px solid ${m.color}55` : "none",
                        outlineOffset: 1,
                        transition: "all 0.12s",
                      }}
                    >{m.avatar}</div>
                  );
                })}
              </div>
            </Field>

            <Field label="Due date">
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark", cursor: "pointer" }}
              />
            </Field>
          </div>

          {/* Row: Tags + Est. hours */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Tags">
              <div style={{
                ...inputStyle, display: "flex", gap: 4, flexWrap: "wrap",
                alignItems: "center", minHeight: 40, padding: "6px 10px",
              }}>
                {tags.map(tag => (
                  <button key={tag} onClick={() => setTags(t => t.filter(x => x !== tag))}
                    className="chip" style={{ cursor: "pointer", gap: 4, fontSize: "0.8rem" }}>
                    {tag}&thinsp;<X size={8} />
                  </button>
                ))}
                <input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(tagInput); } }}
                  onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
                  placeholder={tags.length ? "" : "Add tags…"}
                  style={{
                    background: "transparent", border: "none", outline: "none",
                    fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                    color: "var(--text-secondary)", flex: 1, minWidth: 60,
                  }}
                />
              </div>
            </Field>

            <Field label="Est. hours">
              <div style={{ position: "relative" }}>
                <input
                  type="number" min="0"
                  value={estHours}
                  onChange={e => setEstHours(e.target.value)}
                  placeholder="—"
                  style={{ ...inputStyle, paddingRight: 32 }}
                  onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                  onBlur={e => e.target.style.borderColor = "var(--border)"}
                />
                {estHours !== "" && (
                  <span style={{
                    position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                    fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.9rem", color: "var(--text-muted)",
                    pointerEvents: "none",
                  }}>h</span>
                )}
              </div>
            </Field>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          padding: "14px 24px", borderTop: "1px solid var(--border)",
        }}>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button
            onClick={submit}
            disabled={!title.trim() || saving}
            className="btn btn-primary"
            style={{ opacity: !title.trim() || saving ? 0.5 : 1 }}
          >
            {saving ? "Creating…" : "Create Task"}
          </button>
        </div>
      </div>
    </div>,
    document.body
    )}
    {showNewProject && (
      <NewProjectDialog
        onClose={() => setShowNewProject(false)}
        onCreated={p => { setProject(p.name); setShowNewProject(false); }}
      />
    )}
    </>
  );
}
