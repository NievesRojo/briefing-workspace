import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";

const STATUS_COLOR = {
  "Backlog":            "var(--text-muted)",
  "To do":              "var(--text-secondary)",
  "In radar":           "var(--blue)",
  "Doing":              "var(--green)",
  "Ready for test":     "var(--yellow)",
  "Awaiting feedback":  "var(--orange)",
  "Completed":          "var(--green-dim)",
};

function WorkloadBar({ used, capacity, t }) {
  const pct = Math.min((used / capacity) * 100, 100);
  const color = pct >= 90 ? "var(--red)" : pct >= 70 ? "var(--orange)" : "var(--green-dim)";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span className="label" style={{ fontSize: 9 }}>{used}{t("team_h_assigned")}</span>
        <span className="label" style={{ fontSize: 9, color: pct >= 90 ? "var(--red)" : pct >= 70 ? "var(--orange)" : "var(--text-muted)" }}>
          {capacity - used > 0 ? `${capacity - used}${t("team_h_free")}` : t("team_at_capacity")}
        </span>
      </div>
      <div className="workload-track">
        <div className="workload-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div style={{ marginTop: 4, textAlign: "right" }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: "0.04em", color: pct >= 90 ? "var(--red)" : pct >= 70 ? "var(--orange)" : "var(--text-muted)" }}>
          {Math.round(pct)}%
        </span>
      </div>
    </div>
  );
}

export default function Team() {
  const { t } = useLang();
  const { teamMembers, tasks } = useApp();

  const memberStats = useMemo(() =>
    teamMembers.map(m => {
      const assigned = tasks.filter(tk => tk.assignedTo.includes(m.id) && tk.status !== "Completed");
      const usedHours = assigned.reduce((sum, tk) => sum + (tk.estimatedHours || 0), 0);
      return { ...m, assigned, usedHours };
    }),
    [teamMembers, tasks]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
        {memberStats.map(m => (
          <div key={m.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
              <div className="avatar avatar-xl"
                style={{ background: m.color + "18", color: m.color, border: `1px solid ${m.color}30`, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500 }}>
                {m.avatar}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{m.name}</div>
                {m.title && (
                  <div className="label" style={{ fontSize: 9, marginBottom: 6 }}>{m.title.toUpperCase()}</div>
                )}
                <span className={`tag ${m.role === "Admin" ? "tag-gold" : "tag-green"}`}>{m.role}</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 32, fontWeight: 400, lineHeight: 1, letterSpacing: "-0.02em", color: m.usedHours / m.capacity >= 0.9 ? "var(--red)" : "var(--text-primary)" }}>
                  {m.assigned.length}
                </div>
                <div className="label" style={{ fontSize: 9 }}>{t("team_tasks_label")}</div>
              </div>
            </div>

            <WorkloadBar used={m.usedHours} capacity={m.capacity} t={t} />

            <div>
              {m.assigned.slice(0, 3).map((tk, i) => (
                <div key={tk.id} style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "8px 0",
                  borderBottom: i < Math.min(m.assigned.length, 3) - 1 ? "1px solid var(--border)" : "none"
                }}>
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: STATUS_COLOR[tk.status], flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 11, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {tk.title}
                  </span>
                  <span className="label" style={{ fontSize: 9, whiteSpace: "nowrap" }}>
                    {new Date(tk.dueDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
                  </span>
                </div>
              ))}
              {m.assigned.length > 3 && (
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 6 }}>
                  <span className="label" style={{ fontSize: 9, color: "var(--text-muted)" }}>+{m.assigned.length - 3} {t("team_more")}</span>
                  <ArrowUpRight size={10} style={{ color: "var(--text-muted)" }} />
                </div>
              )}
              {m.assigned.length === 0 && (
                <div className="label" style={{ fontSize: 9, color: "var(--text-muted)", textAlign: "center", padding: "12px 0" }}>
                  {t("team_no_active")}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
