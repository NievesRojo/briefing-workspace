import { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Plus, LayoutGrid, List, Search, Trash2 } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";
import TaskDialog    from "../components/TaskDialog";
import NewTaskDialog from "../components/NewTaskDialog";

const STATUS_KEYS = [
  "status_backlog",
  "status_todo",
  "status_in_radar",
  "status_doing",
  "status_ready_test",
  "status_awaiting_feedback",
  "status_completed",
];
const STATUS_EN = [
  "Backlog",
  "To do",
  "In radar",
  "Doing",
  "Ready for test",
  "Awaiting feedback",
  "Completed",
];
const STATUS_COLOR = {
  "Backlog":            "var(--text-muted)",
  "To do":              "var(--text-secondary)",
  "In radar":           "var(--blue)",
  "Doing":              "var(--green)",
  "Ready for test":     "var(--yellow)",
  "Awaiting feedback":  "var(--orange)",
  "Completed":          "var(--green-dim)",
};
const PRIORITY_COLOR = {
  Urgent: "var(--red)", High: "var(--orange)", Medium: "var(--yellow)", Low: "var(--text-muted)"
};
const PRIORITY_TAG = {
  Urgent: "tag-red", High: "tag-orange", Medium: "tag-yellow", Low: "tag-gray"
};

function Avatar({ member }) {
  if (!member) return null;
  return (
    <div className="avatar avatar-sm"
      style={{ background: member.color + "18", color: member.color, border: `1px solid ${member.color}30` }}
      title={member.name}>
      {member.avatar}
    </div>
  );
}

function DeleteBtn({ onDelete }) {
  return (
    <button
      onClick={e => { e.stopPropagation(); onDelete(); }}
      title="Delete task"
      style={{
        background: "none", border: "none", cursor: "pointer",
        padding: "4px 6px", color: "var(--text-muted)", display: "flex",
        alignItems: "center", gap: 5, borderRadius: "var(--radius-xs)",
        fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
        letterSpacing: "0.06em", transition: "color 0.12s", flexShrink: 0,
      }}
      onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
      onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
    >
      <Trash2 size={12} /> Erase
    </button>
  );
}

function useDropdownPos(open, anchorRef) {
  const [pos, setPos] = useState({ top: 0, left: 0 });
  useEffect(() => {
    if (!open || !anchorRef?.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom;
    setPos(spaceBelow < 200
      ? { bottom: window.innerHeight - r.top + 4, left: r.left }
      : { top: r.bottom + 4, left: r.left });
  }, [open, anchorRef]);
  return pos;
}

function useOutsideClose(open, setOpen, ...refs) {
  useEffect(() => {
    if (!open) return;
    function handler(e) {
      if (refs.every(r => r.current && !r.current.contains(e.target))) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);
}

function InlineAssigneePicker({ taskId, assignedTo, teamMembers }) {
  const { updateTask } = useApp();
  const [open, setOpen] = useState(false);
  const anchorRef  = useRef(null);
  const dropRef    = useRef(null);
  const pos = useDropdownPos(open, anchorRef);
  useOutsideClose(open, setOpen, anchorRef, dropRef);

  function toggle(id) {
    const next = assignedTo.includes(id)
      ? assignedTo.filter(x => x !== id)
      : assignedTo.length < 3 ? [...assignedTo, id] : assignedTo;
    updateTask(taskId, { assignedTo: next });
  }

  return (
    <>
      <div
        ref={anchorRef}
        onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        style={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer", flexShrink: 0 }}
        title="Edit assignees"
      >
        {assignedTo.map(id => {
          const m = teamMembers.find(m => m.id === id);
          if (!m) return null;
          return (
            <div key={id} className="avatar avatar-sm"
              style={{ background: m.color + "18", color: m.color, border: `1px solid ${m.color}30` }}
              title={m.name}>{m.avatar}</div>
          );
        })}
        <div style={{
          width: 22, height: 22, borderRadius: "50%", border: "1px dashed var(--border-strong)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--text-muted)", fontSize: 12, flexShrink: 0,
          transition: "border-color 0.12s, color 0.12s",
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--green)"; e.currentTarget.style.color = "var(--green)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.color = "var(--text-muted)"; }}
        >+</div>
      </div>
      {open && createPortal(
        <div ref={dropRef} onClick={e => e.stopPropagation()} style={{
          position: "fixed", zIndex: 2200, ...pos,
          background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius)", boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          minWidth: 190, padding: 6,
        }}>
          {teamMembers.map(m => {
            const sel = assignedTo.includes(m.id);
            const dis = !sel && assignedTo.length >= 3;
            return (
              <div key={m.id}
                onClick={() => !dis && toggle(m.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 9,
                  padding: "7px 10px", borderRadius: "var(--radius-sm)",
                  cursor: dis ? "default" : "pointer", opacity: dis ? 0.4 : 1,
                  transition: "background 0.1s",
                }}
                onMouseEnter={e => { if (!dis) e.currentTarget.style.background = "var(--bg-card-hover)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
              >
                <div className="avatar avatar-sm"
                  style={{ background: m.color + (sel ? "33" : "18"), color: m.color, border: `1px solid ${m.color}${sel ? "66" : "30"}`, flexShrink: 0 }}>
                  {m.avatar}
                </div>
                <span style={{
                  fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
                  letterSpacing: "0.04em", color: "var(--text-primary)", flex: 1,
                }}>{m.name.split(" ")[0]}</span>
                {sel && <span style={{ color: "var(--green)", fontSize: 11 }}>✓</span>}
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </>
  );
}

const PRIORITIES = ["Urgent", "High", "Medium", "Low"];

function InlinePriorityPicker({ taskId, priority }) {
  const { updateTask } = useApp();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const dropRef   = useRef(null);
  const pos = useDropdownPos(open, anchorRef);
  useOutsideClose(open, setOpen, anchorRef, dropRef);

  return (
    <>
      <span
        ref={anchorRef}
        onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        className={`tag ${PRIORITY_TAG[priority]}`}
        style={{ cursor: "pointer", userSelect: "none", fontSize: 9 }}
        title="Change priority"
      >
        {priority}
      </span>
      {open && createPortal(
        <div ref={dropRef} onClick={e => e.stopPropagation()} style={{
          position: "fixed", zIndex: 2200, ...pos,
          background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius)", boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          minWidth: 140, padding: 6,
        }}>
          {PRIORITIES.map(p => (
            <div key={p}
              onClick={() => { updateTask(taskId, { priority: p }); setOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "7px 12px", borderRadius: "var(--radius-sm)",
                cursor: "pointer", transition: "background 0.1s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.8rem", color: PRIORITY_COLOR[p] }}>{p}</span>
              {p === priority && <span style={{ marginLeft: "auto", color: "var(--green)", fontSize: 11 }}>✓</span>}
            </div>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}

function StatusDetailCard({ task, t, teamMembers, onOpen, onDelete }) {
  const color = STATUS_COLOR[task.status] || "var(--text-muted)";
  const statusLabel = t(STATUS_KEYS[STATUS_EN.indexOf(task.status)]);
  const hasDesc = task.description && task.description.replace(/<[^>]*>/g, "").trim();

  return (
    <div
      onClick={() => onOpen(task)}
      className="card"
      style={{
        padding: 0, overflow: "hidden", cursor: "pointer",
        borderLeft: `3px solid ${color}`,
        transition: "all 0.12s",
      }}
      onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-card-hover)"; e.currentTarget.style.transform = "translateX(2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.transform = ""; }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "18px 22px 10px" }}>
        <h3 style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontSize: "1.35rem", fontWeight: 700, fontStyle: "italic",
          lineHeight: 1.2, flex: 1, minWidth: 0,
        }}>
          {task.title}
        </h3>
        <div onClick={e => e.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, paddingLeft: 16 }}>
          <InlinePriorityPicker taskId={task.id} priority={task.priority} />
          <InlineAssigneePicker taskId={task.id} assignedTo={task.assignedTo ?? []} teamMembers={teamMembers} />
        </div>
      </div>

      {/* Project + Tags meta rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "0 22px 14px" }}>
        {task.project && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.75rem",
              letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)",
              width: 52, flexShrink: 0,
            }}>Project</span>
            <span className="chip" style={{ fontSize: "0.8rem" }}>{task.project}</span>
          </div>
        )}
        {task.tags?.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.75rem",
              letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)",
              width: 52, flexShrink: 0,
            }}>Tags</span>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {task.tags.map(tag => <span key={tag} className="chip" style={{ fontSize: "0.8rem" }}>{tag}</span>)}
            </div>
          </div>
        )}
      </div>

      {/* Description */}
      {hasDesc ? (
        <div
          style={{
            padding: "0 22px 14px",
            fontSize: "0.95rem", lineHeight: 1.7,
            color: "var(--text-secondary)",
          }}
          dangerouslySetInnerHTML={{ __html: task.description }}
        />
      ) : (
        <div style={{
          padding: "0 22px 14px",
          fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.8rem",
          letterSpacing: "0.06em", color: "var(--text-muted)", fontStyle: "normal",
        }}>
          No description
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "10px 22px 10px 18px", borderTop: "1px solid var(--border)",
        background: "var(--bg-surface)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0,
            boxShadow: task.status === "Doing" ? `0 0 5px ${color}` : "none" }} />
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
            letterSpacing: "0.08em", textTransform: "uppercase", color,
          }}>{statusLabel}</span>
        </div>
        {task.dueDate && (
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
            color: "var(--text-muted)", letterSpacing: "0.06em" }}>
            {new Date(task.dueDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
          </span>
        )}
        {task.estimatedHours && (
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
            color: "var(--text-muted)", letterSpacing: "0.06em" }}>
            {task.estimatedHours}h
          </span>
        )}
        <div style={{ marginLeft: "auto" }}>
          <DeleteBtn onDelete={() => onDelete(task.id)} />
        </div>
      </div>
    </div>
  );
}

function KanbanCard({ task, t, teamMembers, onOpen, onDelete }) {
  return (
    <div className="card-sm" style={{ cursor: "pointer", transition: "all 0.12s", marginBottom: 7 }}
      onClick={() => onOpen(task)}
      onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-card-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.transform = ""; }}
    >
      <div style={{ fontWeight: 500, fontSize: 12, lineHeight: 1.4, marginBottom: 10 }}>{task.title}</div>
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
        {task.tags.slice(0, 2).map(tag => <span key={tag} className="chip">{tag}</span>)}
      </div>
      <div onClick={e => e.stopPropagation()} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid var(--border)" }}>
        <InlinePriorityPicker taskId={task.id} priority={task.priority} />
        <InlineAssigneePicker taskId={task.id} assignedTo={task.assignedTo} teamMembers={teamMembers} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
        <span className="label" style={{ fontSize: 9 }}>
          {new Date(task.dueDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
        </span>
        <DeleteBtn onDelete={() => onDelete(task.id)} />
      </div>
    </div>
  );
}

function KanbanColumn({ statusEN, statusLabel, items, t, teamMembers, onOpen, onDelete }) {
  return (
    <div style={{ flex: 1, minWidth: 220 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
        <div style={{
          width: 6, height: 6, borderRadius: "50%",
          background: STATUS_COLOR[statusEN], flexShrink: 0,
          boxShadow: statusEN === "Doing" ? `0 0 6px ${STATUS_COLOR[statusEN]}` : "none"
        }} />
        <span className="label" style={{ fontSize: 10 }}>{statusLabel}</span>
        <span style={{ marginLeft: "auto", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-muted)" }}>{items.length}</span>
      </div>
      {items.map(task => <KanbanCard key={task.id} task={task} t={t} teamMembers={teamMembers} onOpen={onOpen} onDelete={onDelete} />)}
      {items.length === 0 && (
        <div style={{
          textAlign: "center", padding: "20px 12px",
          fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-muted)", letterSpacing: "0.08em",
          border: "1px dashed var(--border)", borderRadius: "var(--radius-sm)"
        }}>
          {t("tasks_empty_col")}
        </div>
      )}
    </div>
  );
}

export default function Tasks() {
  const { t } = useLang();
  const { user, tasks: allTasks, teamMembers, deleteTask } = useApp();
  const [view, setView] = useState("kanban");
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTask,  setSelectedTask]  = useState(null);
  const [showNewTask,   setShowNewTask]   = useState(false);

  const filtered = useMemo(() => allTasks.filter(task => {
    if (filterStatus !== "All" && task.status !== filterStatus) return false;
    if (search && !task.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [allTasks, filterStatus, search]);

  const byStatus = useMemo(() => {
    const g = {};
    STATUS_EN.forEach(s => { g[s] = filtered.filter(task => task.status === s); });
    return g;
  }, [filtered, allTasks]);

  const filterLabels = [
    { value: "All", label: t("tasks_all") },
    ...STATUS_EN.map((s, i) => ({ value: s, label: t(STATUS_KEYS[i]) })),
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
        <div className="topbar-search" style={{ marginLeft: 0, minWidth: 200 }}>
          <Search size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("tasks_search")} />
        </div>

        <div style={{ display: "flex", gap: 3 }}>
          {filterLabels.map(({ value, label }) => (
            <button key={value} className="btn btn-ghost"
              style={{ ...(filterStatus === value ? { background: "var(--bg-elevated)", color: "var(--text-primary)", borderColor: "var(--border-strong)" } : {}) }}
              onClick={() => setFilterStatus(value)}>
              {label.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <button className="btn btn-ghost btn-icon" onClick={() => setView("kanban")}
            style={view === "kanban" ? { color: "var(--green)", borderColor: "rgba(74,222,128,0.3)" } : {}}>
            <LayoutGrid size={14} />
          </button>
          <button className="btn btn-ghost btn-icon" onClick={() => setView("list")}
            style={view === "list" ? { color: "var(--green)", borderColor: "rgba(74,222,128,0.3)" } : {}}>
            <List size={14} />
          </button>
          <button className="btn btn-primary" onClick={() => setShowNewTask(true)}>
            <Plus size={12} /> {t("tasks_new")}
          </button>
        </div>
      </div>

      {/* Status-filtered detail view */}
      {filterStatus !== "All" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_COLOR[filterStatus],
              boxShadow: filterStatus === "Doing" ? `0 0 6px ${STATUS_COLOR[filterStatus]}` : "none" }} />
            <span style={{
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
              letterSpacing: "0.1em", textTransform: "uppercase", color: STATUS_COLOR[filterStatus],
            }}>
              {t(STATUS_KEYS[STATUS_EN.indexOf(filterStatus)])}
            </span>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem", color: "var(--text-muted)" }}>
              — {filtered.length} {filtered.length === 1 ? "task" : "tasks"}
            </span>
          </div>
          {filtered.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "40px 0",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
              color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase",
              border: "1px dashed var(--border)", borderRadius: "var(--radius)",
            }}>
              {t("tasks_empty_col")}
            </div>
          ) : (
            filtered.map(task => (
              <StatusDetailCard key={task.id} task={task} t={t} teamMembers={teamMembers} onOpen={setSelectedTask} onDelete={deleteTask} />
            ))
          )}
        </div>
      )}

      {filterStatus === "All" && view === "kanban" && (
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", overflowX: "auto", paddingBottom: 8 }}>
          {STATUS_EN.map((s, i) => (
            <KanbanColumn key={s} statusEN={s} statusLabel={t(STATUS_KEYS[i])} items={byStatus[s]} t={t} teamMembers={teamMembers} onOpen={setSelectedTask} onDelete={deleteTask} />
          ))}
        </div>
      )}

      {filterStatus === "All" && view === "list" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["tasks_col_task","tasks_col_project","tasks_col_assigned","tasks_col_priority","tasks_col_status","tasks_col_due",""].map(k => (
                  <th key={k} style={{ padding: "11px 16px", textAlign: "left" }}>
                    <span className="label" style={{ fontSize: 9 }}>{t(k)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((task, i) => (
                <tr key={task.id}
                  style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none", cursor: "pointer", transition: "background 0.1s" }}
                  onClick={() => setSelectedTask(task)}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
                  onMouseLeave={e => e.currentTarget.style.background = ""}
                >
                  <td style={{ padding: "11px 16px", fontSize: 12, fontWeight: 500, maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</td>
                  <td style={{ padding: "11px 16px" }}><span className="chip">{task.project}</span></td>
                  <td style={{ padding: "11px 16px" }} onClick={e => e.stopPropagation()}>
                    <InlineAssigneePicker taskId={task.id} assignedTo={task.assignedTo} teamMembers={teamMembers} />
                  </td>
                  <td style={{ padding: "11px 16px" }} onClick={e => e.stopPropagation()}>
                    <InlinePriorityPicker taskId={task.id} priority={task.priority} />
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <span style={{ fontSize: 11, color: STATUS_COLOR[task.status], fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.04em" }}>
                      {t(STATUS_KEYS[STATUS_EN.indexOf(task.status)])}
                    </span>
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <span className="label" style={{ fontSize: 9 }}>
                      {new Date(task.dueDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: "11px 8px", textAlign: "right" }} onClick={e => e.stopPropagation()}>
                    <DeleteBtn onDelete={() => deleteTask(task.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedTask && (
        <TaskDialog task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
      {showNewTask && (
        <NewTaskDialog onClose={() => setShowNewTask(false)} />
      )}
    </div>
  );
}
