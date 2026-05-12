import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Trash2, Search, Plus } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";
import TaskDialog from "../components/TaskDialog";
import NewProjectDialog from "../components/NewProjectDialog";

const STATUS_COLOR = {
  "Backlog":           "var(--text-muted)",
  "To do":             "var(--text-secondary)",
  "In radar":          "var(--blue)",
  "Doing":             "var(--green)",
  "Ready for test":    "var(--yellow)",
  "Awaiting feedback": "var(--orange)",
  "Completed":         "var(--green-dim)",
};

const STATUS_KEYS = [
  "status_backlog","status_todo","status_in_radar",
  "status_doing","status_ready_test","status_awaiting_feedback","status_completed",
];
const STATUS_EN = [
  "Backlog","To do","In radar","Doing","Ready for test","Awaiting feedback","Completed",
];

const BILLING_CFG = {
  billable:    { labelKey: "proj_billable",    cls: "tag-green" },
  invoiceable: { labelKey: "proj_invoiceable", cls: "tag-gold"  },
  none:        { labelKey: "proj_internal",    cls: "tag-gray"  },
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

function TaskRow({ task, teamMembers, t, onOpen }) {
  const statusColor = STATUS_COLOR[task.status] || "var(--text-muted)";
  const statusLabel = t(STATUS_KEYS[STATUS_EN.indexOf(task.status)]);
  return (
    <div onClick={() => onOpen(task)} style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "8px 0", borderBottom: "1px solid var(--border)",
      cursor: "pointer",
    }}
      onMouseEnter={e => e.currentTarget.style.opacity = "0.75"}
      onMouseLeave={e => e.currentTarget.style.opacity = "1"}
    >
      <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor, flexShrink: 0,
        boxShadow: task.status === "Doing" ? `0 0 5px ${statusColor}` : "none",
      }} />
      <span style={{ flex: 1, fontSize: "1rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {task.title}
      </span>
      <span style={{
        fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
        letterSpacing: "0.08em", textTransform: "uppercase",
        color: statusColor, flexShrink: 0,
      }}>
        {statusLabel}
      </span>
      <div style={{ display: "flex", gap: 2, flexShrink: 0 }}>
        {task.assignedTo.map(id => (
          <Avatar key={id} member={teamMembers.find(m => m.id === id)} />
        ))}
      </div>
    </div>
  );
}

function EraseDialog({ project, onClose, onEraseAll, onEraseProject }) {
  return createPortal(
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(8,10,9,0.75)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: "100%", maxWidth: 460,
        background: "var(--bg-card)", border: "1px solid var(--border-strong)",
        borderRadius: "var(--radius)", boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        borderTop: "3px solid var(--red)",
        overflow: "hidden",
      }}>
        <div style={{ padding: "24px 28px 28px", display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "1.25rem", fontWeight: 700, fontStyle: "italic",
            lineHeight: 1.4, color: "var(--text-primary)",
          }}>
            Do you want to erase the whole project along with its respective tasks, or just the project?
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              onClick={onEraseAll}
              style={{
                padding: "12px 18px", borderRadius: "var(--radius-sm)",
                background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)",
                color: "var(--red)", cursor: "pointer", textAlign: "left",
                fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                letterSpacing: "0.08em", transition: "all 0.12s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.2)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.6)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.35)"; }}
            >
              The whole project
            </button>
            <button
              onClick={onEraseProject}
              style={{
                padding: "12px 18px", borderRadius: "var(--radius-sm)",
                background: "var(--bg-elevated)", border: "1px solid var(--border)",
                color: "var(--text-secondary)", cursor: "pointer", textAlign: "left",
                fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                letterSpacing: "0.08em", transition: "all 0.12s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-card-hover)"; e.currentTarget.style.color = "var(--text-primary)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-elevated)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              Just the project
            </button>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ alignSelf: "flex-end" }}>
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function ProjectCard({ project, tasks, teamMembers, t, onOpen, onEdit, onErase }) {
  const billing = BILLING_CFG[project.billing] || BILLING_CFG.none;
  const openCount = tasks.filter(tk => tk.status !== "Completed").length;

  return (
    <div className="card" style={{
      display: "flex", flexDirection: "column", gap: 0, padding: 0, overflow: "hidden",
      borderTop: `2px solid ${project.color}`,
    }}>

      {/* ── Header ── */}
      <div style={{ padding: "22px 24px 18px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: project.color, flexShrink: 0,
              boxShadow: `0 0 8px ${project.color}60`,
            }} />
            <h2 style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: "1.5rem", fontWeight: 700, fontStyle: "italic",
              letterSpacing: "-0.01em", lineHeight: 1,
            }}>
              {project.name}
            </h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className={`tag ${billing.cls}`}>{t(billing.labelKey)}</span>
            <button
              onClick={() => onEdit(project)}
              title="Edit project"
              style={{
                background: "none", border: "none", cursor: "pointer", padding: 4,
                color: "var(--text-muted)", display: "flex", alignItems: "center",
                borderRadius: "var(--radius-xs)", transition: "color 0.12s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
              onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
            >
              <Pencil size={13} />
            </button>
          </div>
        </div>

        {project.description && (
          <p style={{ fontSize: "1rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 12 }}>
            {project.description}
          </p>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)",
          }}>
            {t("proj_client")}
          </span>
          <span className="chip">{project.client}</span>
        </div>
      </div>

      {/* ── Task list ── */}
      <div style={{ padding: "14px 24px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-label)",
          }}>
            {t("proj_tasks")}
          </span>
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            color: "var(--text-muted)",
          }}>
            {tasks.length > 0 ? `${openCount} ${t("proj_open")} · ${tasks.length} ${t("proj_total")}` : ""}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "16px 0",
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase",
            border: "1px dashed var(--border)", borderRadius: "var(--radius-sm)",
          }}>
            {t("proj_no_tasks")}
          </div>
        ) : (
          <div>
            {tasks.map((task, i) => (
              <div key={task.id} style={{ borderBottom: i < tasks.length - 1 ? "none" : "none" }}>
                <TaskRow task={task} teamMembers={teamMembers} t={t} onOpen={onOpen} />
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
          <button
            onClick={() => onErase(project)}
            title="Erase project"
            style={{
              background: "none", border: "none", cursor: "pointer",
              padding: "4px 6px", color: "var(--text-muted)", display: "flex",
              alignItems: "center", gap: 5, borderRadius: "var(--radius-xs)",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
              letterSpacing: "0.06em", transition: "color 0.12s",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          >
            <Trash2 size={12} /> Erase
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const { t } = useLang();
  const { projects, tasks, teamMembers, deleteProject } = useApp();
  const [selectedTask,    setSelectedTask]    = useState(null);
  const [editingProject,  setEditingProject]  = useState(null);
  const [showNewProject,  setShowNewProject]  = useState(false);
  const [erasingProject,  setErasingProject]  = useState(null);
  const [search,          setSearch]          = useState("");

  const projectsWithTasks = useMemo(() =>
    projects
      .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
      .map(p => ({
        ...p,
        tasks: tasks.filter(tk => tk.project === p.name),
      })),
    [projects, tasks, search]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
        <div className="topbar-search" style={{ marginLeft: 0, minWidth: 200 }}>
          <Search size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("proj_search")} />
        </div>
        <div style={{ marginLeft: "auto" }}>
          <button className="btn btn-primary" onClick={() => setShowNewProject(true)}>
            <Plus size={12} /> {t("proj_new")}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))", gap: 20 }}>
        {projectsWithTasks.map(p => (
          <ProjectCard
            key={p.id}
            project={p}
            tasks={p.tasks}
            teamMembers={teamMembers}
            t={t}
            onOpen={setSelectedTask}
            onEdit={setEditingProject}
            onErase={setErasingProject}
          />
        ))}
      </div>
      {selectedTask && (
        <TaskDialog task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
      {showNewProject && (
        <NewProjectDialog onClose={() => setShowNewProject(false)} />
      )}
      {editingProject && (
        <NewProjectDialog project={editingProject} onClose={() => setEditingProject(null)} />
      )}
      {erasingProject && (
        <EraseDialog
          project={erasingProject}
          onClose={() => setErasingProject(null)}
          onEraseAll={() => {
            deleteProject(erasingProject.id, { withTasks: true, projectName: erasingProject.name });
            setErasingProject(null);
          }}
          onEraseProject={() => {
            deleteProject(erasingProject.id);
            setErasingProject(null);
          }}
        />
      )}
    </div>
  );
}
