import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckSquare, Clock, TrendingUp, CheckCircle2,
  FileUp, MessageSquare, UserPlus, ArrowUpRight
} from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";

const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);

function daysDiff(dateStr) {
  if (!dateStr) return Infinity;
  const d = new Date(dateStr + "T00:00:00");
  return Math.floor((d - TODAY) / (1000 * 60 * 60 * 24));
}

function urgencyClass(n) {
  if (n < 0) return "overdue";
  if (n <= 2) return "due-soon";
  return "this-week";
}


function Avatar({ member, size = "" }) {
  if (!member) return null;
  return (
    <div
      className={`avatar${size ? ` avatar-${size}` : ""}`}
      style={{ background: member.color + "18", color: member.color, border: `1px solid ${member.color}30` }}
      title={member.name}
    >
      {member.avatar}
    </div>
  );
}

const ACTIVITY_CFG = {
  task:    { icon: CheckCircle2,  bg: "rgba(74,222,128,0.1)",  color: "var(--green)" },
  file:    { icon: FileUp,        bg: "rgba(240,180,41,0.1)",  color: "var(--gold)" },
  comment: { icon: MessageSquare, bg: "rgba(96,165,250,0.1)",  color: "var(--blue)" },
  assign:  { icon: UserPlus,      bg: "rgba(167,139,250,0.1)", color: "var(--purple)" },
  status:  { icon: TrendingUp,    bg: "rgba(251,146,60,0.1)",  color: "var(--orange)" },
};

const ACTIVITY_KEY = {
  task:    "act_completed",
  file:    "act_uploaded",
  comment: "act_commented",
  assign:  "act_assigned",
  status:  "act_moved",
};

function DeadlineTimeline({ taskList, t }) {
  const upcoming = taskList
    .filter(t => t.status !== "Completed")
    .map(t => ({ ...t, days: daysDiff(t.dueDate) }))
    .filter(t => t.days >= 0 && t.days <= 30)
    .sort((a, b) => a.days - b.days)
    .slice(0, 7);

  if (!upcoming.length) return (
    <div className="empty-state"><CheckCircle2 size={28} /><span>{t("dash_no_deadlines")}</span></div>
  );

  return (
    <div style={{ position: "relative", paddingTop: 8 }}>
      <div style={{ position: "absolute", top: 36, left: 0, right: 0, height: 1, background: "var(--border)" }} />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {upcoming.map(item => {
          const dotColor = item.days <= 2 ? "var(--orange)" : item.days <= 7 ? "var(--gold)" : "var(--green)";
          return (
            <div key={item.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1 }}>
              <div className="label" style={{ fontSize: 9 }}>
                {item.days === 0 ? "TODAY" : `+${item.days}D`}
              </div>
              <div className="timeline-dot" style={{ background: dotColor, boxShadow: `0 0 6px ${dotColor}` }} />
              <div style={{
                fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "var(--text-secondary)",
                textAlign: "center", maxWidth: 68, lineHeight: 1.35,
                overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical"
              }}>
                {item.title.split("—")[0].trim().toUpperCase()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useLang();
  const { user, tasks, teamMembers } = useApp();
  const navigate = useNavigate();
  const currentUser = user || { id: 1, name: "—" };
  const activityFeed = [];

  const urgencyInfo = (n) => {
    if (n < 0)  return { label: `${Math.abs(n)}${t("urg_overdue")}`, cls: "tag-red" };
    if (n === 0) return { label: t("urg_today"),   cls: "tag-orange" };
    if (n === 1) return { label: t("urg_tomorrow"), cls: "tag-orange" };
    return           { label: `${n}${t("urg_days_left")}`, cls: "tag-yellow" };
  };

  const priorityCls = (p) =>
    ({ Urgent: "tag-red", High: "tag-orange", Medium: "tag-yellow", Low: "tag-gray" }[p] || "tag-gray");

  const dueSoon = useMemo(() =>
    tasks
      .filter(t => t.status !== "Completed" && t.assignedTo.includes(currentUser.id))
      .map(t => ({ ...t, daysLeft: daysDiff(t.dueDate) }))
      .filter(t => t.daysLeft <= 7)
      .sort((a, b) => a.daysLeft - b.daysLeft),
    [tasks, currentUser.id]
  );

  const stats = useMemo(() => ({
    open:        tasks.filter(t => ["Backlog","To do","In radar"].includes(t.status)).length,
    inProgress:  tasks.filter(t => ["Doing","Ready for test","Awaiting feedback"].includes(t.status)).length,
    dueThisWeek: tasks.filter(t => t.status !== "Completed" && daysDiff(t.dueDate) >= 0 && daysDiff(t.dueDate) <= 7).length,
    done:        tasks.filter(t => t.status === "Completed").length,
  }), [tasks]);

  const myTasks = dueSoon.filter(item => item.assignedTo.includes(currentUser.id));

  const statCards = [
    { labelKey: "dash_open_tasks",      value: stats.open,        accent: "green",  icon: CheckSquare },
    { labelKey: "dash_in_progress",     value: stats.inProgress,  accent: "gold",   icon: TrendingUp },
    { labelKey: "dash_due_this_week",   value: stats.dueThisWeek, accent: "blue",   icon: Clock },
    { labelKey: "dash_completed_month", value: stats.done,        accent: "purple", icon: CheckCircle2 },
  ];

  const accentColor = { green: "var(--green)", gold: "var(--gold)", blue: "var(--blue)", purple: "var(--purple)" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* Welcome */}
      <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 22, marginBottom: 4 }}>
        <div className="label" style={{ marginBottom: 6 }}>{(() => { const h = new Date().getHours(); return t(h < 12 ? "dash_good_morning" : h < 18 ? "dash_good_afternoon" : "dash_good_evening"); })()}</div>
        <div className="heading-serif" style={{ lineHeight: 1 }}>
          {currentUser.name.split(" ")[0]} — {t("dash_studio_today")}
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4">
        {statCards.map(({ labelKey, value, accent, icon: Icon }) => (
          <div key={labelKey} className={`stat-card ${accent}`}>
            <div className="label">{t(labelKey)}</div>
            <div style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 42, fontWeight: 400, lineHeight: 1, letterSpacing: "-0.03em",
              color: accentColor[accent],
            }}>
              {String(value).padStart(2, "0")}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="label" style={{ fontSize: 9 }}>{t("dash_tasks_unit")}</span>
              <Icon size={14} style={{ color: "var(--text-muted)", opacity: 0.5 }} />
            </div>
          </div>
        ))}
      </div>

      {/* Main row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>

        {/* Due in 7 days */}
        <div className="card" style={{ padding: "22px 24px" }}>
          <div className="section-header">
            <div>
              <div className="section-title">{t("dash_due_7")}</div>
              <div className="section-value">
                {dueSoon.length} {dueSoon.length === 1 ? t("dash_need_attention") : t("dash_need_attention_pl")}
              </div>
            </div>
            <button className="btn btn-ghost" style={{ gap: 4 }} onClick={() => navigate("/tasks")}>
              {t("dash_view_all")} <ArrowUpRight size={11} />
            </button>
          </div>

          {dueSoon.length === 0 ? (
            <div className="empty-state"><CheckCircle2 size={28} /><span>{t("dash_all_clear")}</span></div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {dueSoon.map(task => {
                const u = urgencyInfo(task.daysLeft);
                return (
                  <div key={task.id} className={`task-due-card ${urgencyClass(task.daysLeft)}`}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ fontWeight: 500, fontSize: 13, flex: 1, minWidth: 0, lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>
                        {task.title}
                      </div>
                      <span className={`tag ${u.cls}`} style={{ flexShrink: 0 }}>{u.label}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span className="chip">{task.project}</span>
                      <span className={`tag ${priorityCls(task.priority)}`}>{task.priority}</span>
                      <div style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
                        {task.assignedTo.map(id => <Avatar key={id} member={teamMembers.find(m => m.id === id)} size="sm" />)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="card" style={{ padding: "22px 24px" }}>
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">{t("dash_activity")}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 6px var(--green)" }} />
              <span className="section-value" style={{ fontSize: 18 }}>{t("dash_live_feed")}</span>
            </div>
          </div>

          {activityFeed.map(item => {
            const cfg = ACTIVITY_CFG[item.type] || ACTIVITY_CFG.task;
            const Icon = cfg.icon;
            return (
              <div key={item.id} className="activity-item">
                <div className="activity-icon" style={{ background: cfg.bg, color: cfg.color }}>
                  <Icon size={12} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, lineHeight: 1.5, color: "var(--text-secondary)" }}>
                    <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{item.user.name.split(" ")[0]}</span>
                    {" "}{t(ACTIVITY_KEY[item.type])}{" "}
                    <span style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>"{item.target}"</span>
                  </div>
                  <div className="label" style={{ marginTop: 3, fontSize: 9 }}>{item.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

        {/* My Tasks */}
        <div className="card" style={{ padding: "22px 24px" }}>
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">{t("dash_assigned_me")}</div>
            <div className="section-value">{t("dash_my_tasks")}</div>
          </div>
          {myTasks.length === 0 ? (
            <div className="empty-state"><CheckCircle2 size={28} /><span>{t("dash_all_caught")}</span></div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {myTasks.map(task => {
                const u = urgencyInfo(task.daysLeft);
                return (
                  <div key={task.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 0", borderBottom: "1px solid var(--border)"
                  }}>
                    <div style={{ width: 3, height: 28, borderRadius: 99, flexShrink: 0, background: task.daysLeft < 0 ? "var(--red)" : task.daysLeft <= 2 ? "var(--orange)" : "var(--gold)" }} />
                    <div style={{ flex: 1, minWidth: 0, fontSize: 12, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {task.title}
                    </div>
                    <span className={`tag ${u.cls}`}>{u.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 30-Day Timeline */}
        <div className="card" style={{ padding: "22px 24px" }}>
          <div style={{ marginBottom: 20 }}>
            <div className="section-title">{t("dash_30day")}</div>
            <div className="section-value">{t("dash_milestones")}</div>
          </div>
          <DeadlineTimeline taskList={tasks} t={t} />
          <div style={{ display: "flex", gap: 16, marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
            {[
              { labelKey: "dash_1_2_days",  color: "var(--orange)" },
              { labelKey: "dash_3_7_days",  color: "var(--gold)" },
              { labelKey: "dash_8_30_days", color: "var(--green)" },
            ].map(({ labelKey, color }) => (
              <div key={labelKey} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: color }} />
                <span className="label" style={{ fontSize: 9 }}>{t(labelKey)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
