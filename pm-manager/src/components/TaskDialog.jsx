import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Calendar, User, Flag, Tag, Clock, AlignLeft, Layers, FolderOpen, Bold, Italic, Link } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";

const STATUS_KEYS = [
  "status_backlog","status_todo","status_in_radar",
  "status_doing","status_ready_test","status_awaiting_feedback","status_completed",
];
const STATUS_EN = [
  "Backlog","To do","In radar","Doing","Ready for test","Awaiting feedback","Completed",
];
const STATUS_COLOR = {
  "Backlog":           "var(--text-muted)",
  "To do":             "var(--text-secondary)",
  "In radar":          "var(--blue)",
  "Doing":             "var(--green)",
  "Ready for test":    "var(--yellow)",
  "Awaiting feedback": "var(--orange)",
  "Completed":         "var(--green-dim)",
};
const PRIORITIES = ["Urgent","High","Medium","Low"];
const PRIORITY_COLOR = {
  Urgent:"var(--red)", High:"var(--orange)", Medium:"var(--yellow)", Low:"var(--text-muted)"
};
const PRIORITY_TAG = {
  Urgent:"tag-red", High:"tag-orange", Medium:"tag-yellow", Low:"tag-gray"
};

function Dropdown({ open, onClose, anchorRef, children, minWidth = 180 }) {
  const ref  = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!open || !anchorRef?.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom;
    setPos(spaceBelow < 180
      ? { bottom: window.innerHeight - r.top + 4, left: r.left }
      : { top: r.bottom + 4, left: r.left }
    );
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return;
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) onClose(); }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div ref={ref} style={{
      position: "fixed", zIndex: 2100, minWidth,
      background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
      borderRadius: "var(--radius-sm)", overflow: "hidden",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      ...pos,
    }}>
      {children}
    </div>,
    document.body
  );
}

function DropItem({ onClick, active, children }) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 8, padding: "9px 14px",
      width: "100%", background: "none", border: "none", cursor: "pointer",
      borderBottom: "1px solid var(--border)", textAlign: "left",
      color: "var(--text-primary)", fontFamily: "inherit",
    }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
      onMouseLeave={e => e.currentTarget.style.background = "none"}
    >
      {children}
      {active && <span style={{ marginLeft: "auto", color: "var(--green)", fontSize: 12 }}>✓</span>}
    </button>
  );
}

function MetaRow({ icon: Icon, label, children }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start",
      padding: "9px 0", borderBottom: "1px solid var(--border)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, width: 148, flexShrink: 0 }}>
        <Icon size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        <span style={{
          fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
          letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-label)",
        }}>
          {label}
        </span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center" }}>{children}</div>
    </div>
  );
}

function ToolbarBtn({ onMouseDown, active, title, children }) {
  return (
    <button
      onMouseDown={onMouseDown}
      title={title}
      style={{
        width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
        background: active ? "var(--bg-card-hover)" : "transparent",
        border: `1px solid ${active ? "var(--border-strong)" : "var(--border)"}`,
        borderRadius: "var(--radius-xs)", cursor: "pointer",
        color: active ? "var(--text-primary)" : "var(--text-muted)",
        transition: "all 0.1s", flexShrink: 0,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.color = "var(--text-primary)"; }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; } }}
    >
      {children}
    </button>
  );
}

function RichEditor({ initialValue, onSave }) {
  const editorRef   = useRef(null);
  const savedRange  = useRef(null);
  const [linkMode,  setLinkMode]  = useState(false);
  const [linkUrl,   setLinkUrl]   = useState("");
  const linkInputRef = useRef(null);

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initialValue || "";
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (linkMode) linkInputRef.current?.focus();
  }, [linkMode]);

  function exec(cmd) {
    editorRef.current?.focus();
    document.execCommand(cmd, false, null);
  }

  function saveRange() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) savedRange.current = sel.getRangeAt(0).cloneRange();
  }

  function restoreRange() {
    const sel = window.getSelection();
    if (savedRange.current) { sel.removeAllRanges(); sel.addRange(savedRange.current); }
  }

  function openLink(e) {
    e.preventDefault();
    saveRange();
    setLinkUrl("");
    setLinkMode(true);
  }

  function insertLink(e) {
    e?.preventDefault();
    const url = linkUrl.trim();
    if (!url) { setLinkMode(false); return; }
    const full = /^https?:\/\//i.test(url) ? url : "https://" + url;
    editorRef.current?.focus();
    restoreRange();
    document.execCommand("createLink", false, full);
    // Make links open in new tab
    editorRef.current?.querySelectorAll("a").forEach(a => {
      a.target = "_blank"; a.rel = "noopener noreferrer";
    });
    setLinkMode(false);
    onSave(editorRef.current.innerHTML);
  }

  function handleKeyDown(e) {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === "b") { e.preventDefault(); exec("bold"); }
    if (mod && e.key === "i") { e.preventDefault(); exec("italic"); }
    if (mod && e.key === "k") { e.preventDefault(); saveRange(); setLinkUrl(""); setLinkMode(true); }
  }

  return (
    <div style={{
      background: "var(--bg-elevated)", border: "1px solid var(--border)",
      borderRadius: "var(--radius-sm)", transition: "border-color 0.12s",
    }}
      onFocusCapture={e => e.currentTarget.style.borderColor = "var(--border-strong)"}
      onBlurCapture={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          e.currentTarget.style.borderColor = "var(--border)";
          onSave(editorRef.current?.innerHTML || "");
        }
      }}
    >
      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 4, padding: "6px 10px",
        borderBottom: "1px solid var(--border)",
      }}>
        <ToolbarBtn title="Bold (Ctrl+B)" onMouseDown={e => { e.preventDefault(); exec("bold"); }}>
          <Bold size={12} />
        </ToolbarBtn>
        <ToolbarBtn title="Italic (Ctrl+I)" onMouseDown={e => { e.preventDefault(); exec("italic"); }}>
          <Italic size={12} />
        </ToolbarBtn>
        <ToolbarBtn title="Insert link (Ctrl+K)" onMouseDown={openLink} active={linkMode}>
          <Link size={12} />
        </ToolbarBtn>

        {linkMode && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 4, flex: 1 }}>
            <input
              ref={linkInputRef}
              value={linkUrl}
              onChange={e => setLinkUrl(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") { e.preventDefault(); insertLink(); }
                if (e.key === "Escape") { e.preventDefault(); setLinkMode(false); }
              }}
              placeholder="https://…"
              style={{
                flex: 1, background: "var(--bg-card)", border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-xs)", outline: "none",
                padding: "3px 8px", fontSize: "0.9rem",
                fontFamily: "'IBM Plex Mono', monospace", color: "var(--text-primary)",
              }}
            />
            <button
              onMouseDown={insertLink}
              style={{
                background: "var(--green)", color: "#000", border: "none",
                borderRadius: "var(--radius-xs)", padding: "3px 10px",
                fontSize: "0.85rem", fontFamily: "'IBM Plex Mono', monospace",
                cursor: "pointer", letterSpacing: "0.05em",
              }}
            >
              OK
            </button>
            <button
              onMouseDown={e => { e.preventDefault(); setLinkMode(false); }}
              style={{
                background: "transparent", color: "var(--text-muted)", border: "none",
                cursor: "pointer", padding: "3px 4px", fontSize: "0.85rem",
              }}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Add a description…"
        onKeyDown={handleKeyDown}
        onInput={() => {}}
        style={{
          minHeight: 100, padding: "12px 14px",
          fontSize: "1rem", lineHeight: 1.7,
          color: "var(--text-primary)", outline: "none",
          fontFamily: "'Inter', sans-serif",
        }}
      />
    </div>
  );
}

export default function TaskDialog({ task, onClose }) {
  const { t } = useLang();
  const { teamMembers, updateTask } = useApp();

  const [title,        setTitle]        = useState(task.title);
  const [description,  setDescription]  = useState(task.description || "");
  const [status,       setStatus]       = useState(task.status);
  const [priority,     setPriority]     = useState(task.priority);
  const [tags,         setTags]         = useState(task.tags || []);
  const [tagInput,     setTagInput]     = useState("");
  const [assignedTo,   setAssignedTo]   = useState(task.assignedTo || []);
  const [dueDate,      setDueDate]      = useState(task.dueDate || "");
  const [estHours,     setEstHours]     = useState(task.estimatedHours ?? "");
  const [statusOpen,   setStatusOpen]   = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [assigneeOpen, setAssigneeOpen] = useState(false);
  const statusAnchor   = useRef(null);
  const priorityAnchor = useRef(null);
  const assigneeAnchor = useRef(null);

  async function save(field, value) {
    await updateTask(task.id, { [field]: value });
  }

  async function changeStatus(s) {
    setStatus(s); setStatusOpen(false);
    await save("status", s);
  }

  async function changePriority(p) {
    setPriority(p); setPriorityOpen(false);
    await save("priority", p);
  }

  async function toggleAssignee(id) {
    let next;
    if (assignedTo.includes(id)) {
      next = assignedTo.filter(x => x !== id);
    } else {
      if (assignedTo.length >= 3) return;
      next = [...assignedTo, id];
    }
    setAssignedTo(next);
    setAssigneeOpen(false);
    await save("assignedTo", next);
  }

  async function changeDueDate(val) {
    setDueDate(val);
    await save("dueDate", val);
  }

  async function changeEstHours(val) {
    const n = val === "" ? "" : Number(val);
    setEstHours(n);
    await save("estimatedHours", n === "" ? null : n);
  }

  async function addTag(raw) {
    const tag = raw.trim();
    if (!tag || tags.includes(tag)) { setTagInput(""); return; }
    const next = [...tags, tag];
    setTags(next); setTagInput("");
    await save("tags", next);
  }

  async function removeTag(tag) {
    const next = tags.filter(tg => tg !== tag);
    setTags(next);
    await save("tags", next);
  }

  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const fmt = d => d
    ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "—";

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(8,10,9,0.75)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: 700, maxHeight: "90vh",
          background: "var(--bg-card)", border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius)", display: "flex", flexDirection: "column",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        }}
      >
        {/* ── Header ── */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "13px 24px", borderBottom: "1px solid var(--border)",
          background: "var(--bg-surface)", borderRadius: "var(--radius) var(--radius) 0 0",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="chip" style={{ fontSize: "0.85rem" }}>{task.project}</span>
            <span style={{ color: "var(--border-strong)", fontSize: "0.9rem" }}>›</span>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLOR[status] }} />
              <span style={{
                fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                letterSpacing: "0.08em", textTransform: "uppercase",
                color: STATUS_COLOR[status],
              }}>
                {t(STATUS_KEYS[STATUS_EN.indexOf(status)])}
              </span>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--text-muted)", display: "flex", padding: 4,
            borderRadius: "var(--radius-xs)", transition: "color 0.1s",
          }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div style={{ overflow: "auto", flex: 1, padding: "28px 28px 24px" }}>

          {/* Title */}
          <textarea
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={() => save("title", title)}
            rows={2}
            style={{
              width: "100%", background: "transparent", border: "none", outline: "none",
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: "2rem", fontWeight: 700, fontStyle: "italic",
              color: "var(--text-primary)", lineHeight: 1.2,
              letterSpacing: "-0.01em", resize: "none", marginBottom: 28,
              display: "block",
            }}
          />

          {/* ── Metadata grid (2 columns) ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 40px", marginBottom: 28 }}>

            {/* Left column */}
            <div>
              {/* Status */}
              <MetaRow icon={Layers} label="Status">
                <div ref={statusAnchor} style={{ position: "relative" }}>
                  <button
                    onClick={() => { setStatusOpen(o => !o); setPriorityOpen(false); setAssigneeOpen(false); }}
                    style={{
                      background: STATUS_COLOR[status] + "18",
                      border: `1px solid ${STATUS_COLOR[status]}30`,
                      borderRadius: "var(--radius-xs)", cursor: "pointer",
                      padding: "3px 10px", display: "inline-flex", alignItems: "center", gap: 6,
                    }}
                  >
                    <div style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: STATUS_COLOR[status], flexShrink: 0,
                      boxShadow: status === "Doing" ? `0 0 5px ${STATUS_COLOR[status]}` : "none",
                    }} />
                    <span style={{
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                      letterSpacing: "0.08em", textTransform: "uppercase",
                      color: STATUS_COLOR[status],
                    }}>
                      {t(STATUS_KEYS[STATUS_EN.indexOf(status)])}
                    </span>
                  </button>
                  <Dropdown open={statusOpen} onClose={() => setStatusOpen(false)} anchorRef={statusAnchor} minWidth={200}>
                    {STATUS_EN.map((s, i) => (
                      <DropItem key={s} onClick={() => changeStatus(s)} active={s === status}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLOR[s], flexShrink: 0 }} />
                        <span style={{
                          fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                          letterSpacing: "0.08em", textTransform: "uppercase", color: STATUS_COLOR[s],
                        }}>
                          {t(STATUS_KEYS[i])}
                        </span>
                      </DropItem>
                    ))}
                  </Dropdown>
                </div>
              </MetaRow>

              {/* Created */}
              <MetaRow icon={Calendar} label="Created">
                <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>{fmt(task.createdAt)}</span>
              </MetaRow>

              {/* Due date */}
              <MetaRow icon={Calendar} label="Due date">
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => changeDueDate(e.target.value)}
                  style={{
                    background: "transparent", border: "none", outline: "none",
                    fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.95rem",
                    color: dueDate ? "var(--text-secondary)" : "var(--text-muted)",
                    cursor: "pointer", colorScheme: "dark",
                  }}
                />
              </MetaRow>

              {/* Tags */}
              <MetaRow icon={Tag} label="Tags">
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                  {tags.map(tag => (
                    <button key={tag} onClick={() => removeTag(tag)}
                      className="chip"
                      style={{ cursor: "pointer", gap: 4 }}
                      title="Remove"
                    >
                      {tag}&thinsp;<X size={8} />
                    </button>
                  ))}
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(tagInput); }
                    }}
                    onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
                    placeholder="Add…"
                    style={{
                      background: "transparent", border: "none", outline: "none",
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                      color: "var(--text-secondary)", width: 60,
                    }}
                  />
                </div>
              </MetaRow>
            </div>

            {/* Right column */}
            <div>
              {/* Assignee */}
              <MetaRow icon={User} label="Assignee">
                <div ref={assigneeAnchor} style={{ position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}
                    onClick={() => { setAssigneeOpen(o => !o); setStatusOpen(false); setPriorityOpen(false); }}
                  >
                    {assignedTo.length === 0 ? (
                      <span style={{ color: "var(--text-muted)", fontSize: "1rem" }}>—</span>
                    ) : (
                      assignedTo.map(id => {
                        const m = teamMembers.find(x => x.id === id);
                        if (!m) return null;
                        return (
                          <div key={id} className="avatar avatar-sm" title={m.name}
                            style={{ background: m.color + "18", color: m.color, border: `1px solid ${m.color}30` }}>
                            {m.avatar}
                          </div>
                        );
                      })
                    )}
                    {assignedTo.length < 3 && (
                      <div style={{
                        width: 26, height: 26, borderRadius: "50%",
                        border: "1px dashed var(--border-strong)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "var(--text-muted)", fontSize: 14, lineHeight: 1,
                      }}>+</div>
                    )}
                  </div>
                  <Dropdown open={assigneeOpen} onClose={() => setAssigneeOpen(false)} anchorRef={assigneeAnchor} minWidth={200}>
                    {teamMembers.map(m => {
                      const selected = assignedTo.includes(m.id);
                      const disabled = !selected && assignedTo.length >= 3;
                      return (
                        <DropItem key={m.id} onClick={() => !disabled && toggleAssignee(m.id)} active={selected}>
                          <div className="avatar avatar-sm"
                            style={{ background: m.color + "18", color: m.color, border: `1px solid ${m.color}30`, opacity: disabled ? 0.4 : 1 }}>
                            {m.avatar}
                          </div>
                          <span style={{ fontSize: "1rem", opacity: disabled ? 0.4 : 1 }}>{m.name}</span>
                        </DropItem>
                      );
                    })}
                  </Dropdown>
                </div>
              </MetaRow>

              {/* Priority */}
              <MetaRow icon={Flag} label="Priority">
                <div ref={priorityAnchor} style={{ position: "relative" }}>
                  <button
                    onClick={() => { setPriorityOpen(o => !o); setStatusOpen(false); setAssigneeOpen(false); }}
                    className={`tag ${PRIORITY_TAG[priority]}`}
                    style={{ cursor: "pointer", border: "none" }}
                  >
                    {priority}
                  </button>
                  <Dropdown open={priorityOpen} onClose={() => setPriorityOpen(false)} anchorRef={priorityAnchor} minWidth={150}>
                    {PRIORITIES.map(p => (
                      <DropItem key={p} onClick={() => changePriority(p)} active={p === priority}>
                        <span style={{
                          fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                          color: PRIORITY_COLOR[p],
                        }}>
                          {p}
                        </span>
                      </DropItem>
                    ))}
                  </Dropdown>
                </div>
              </MetaRow>

              {/* Project */}
              <MetaRow icon={FolderOpen} label="Project">
                <span className="chip" style={{ fontSize: "0.85rem" }}>{task.project}</span>
              </MetaRow>

              {/* Estimated hours */}
              <MetaRow icon={Clock} label="Est. hours">
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <input
                    type="number"
                    min="0"
                    value={estHours}
                    onChange={e => changeEstHours(e.target.value)}
                    placeholder="—"
                    style={{
                      background: "transparent", border: "none", outline: "none",
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: "1rem",
                      color: "var(--text-secondary)", width: 56,
                      MozAppearance: "textfield",
                    }}
                  />
                  {estHours !== "" && estHours !== null && (
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "1rem", color: "var(--text-muted)" }}>h</span>
                  )}
                </div>
              </MetaRow>
            </div>
          </div>

          {/* ── Description ── */}
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <AlignLeft size={13} style={{ color: "var(--text-muted)" }} />
              <span style={{
                fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-label)",
              }}>
                Description
              </span>
            </div>
            <RichEditor
              initialValue={description}
              onSave={html => { setDescription(html); save("description", html); }}
            />
          </div>

        </div>
      </div>
    </div>,
    document.body
  );
}
