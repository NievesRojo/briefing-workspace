import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Briefcase, CheckSquare, Users, FolderOpen,
  Bell, Search, Plus, Settings, ChevronUp,
  UserCircle, LogOut, QrCode, Timer, X,
  Film, CalendarDays, ClipboardList
} from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp }  from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import NewTaskDialog    from "./NewTaskDialog";
import NewProjectDialog from "./NewProjectDialog";
import SnackbarStack    from "./SnackbarStack";

const MONTHS    = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const MONTHS_ES = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];

function todayString(lang) {
  const d = new Date();
  const m = lang === "es" ? MONTHS_ES[d.getMonth()] : MONTHS[d.getMonth()];
  return `${m} ${String(d.getDate()).padStart(2, "0")}, ${d.getFullYear()}`;
}

export default function Layout({ children }) {
  const { lang, setLang, t } = useLang();
  const { tasks } = useApp();
  const { user, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [fabOpen,     setFabOpen]     = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);
  const [showNewProj, setShowNewProj] = useState(false);
  const menuRef = useRef(null);
  const fabRef  = useRef(null);

  const openCount = tasks.filter(tk => tk.status !== "Completed").length;

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (fabRef.current && !fabRef.current.contains(e.target)) setFabOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const navItems = [
    { labelKey: "nav_dashboard", icon: LayoutDashboard, to: "/" },
    { labelKey: "nav_projects",  icon: Briefcase,       to: "/projects" },
    { labelKey: "nav_tasks",     icon: CheckSquare,     to: "/tasks" },
    { labelKey: "nav_team",      icon: Users,           to: "/team" },
  ];

  const PAGE_META = {
    "/":        { titleKey: "nav_dashboard", subKey: "topbar_overview" },
    "/projects": { titleKey: "nav_projects",  subKey: "topbar_projects_sub" },
    "/tasks":    { titleKey: "nav_tasks",     subKey: "topbar_all_proj" },
    "/team":    { titleKey: "nav_team",      subKey: "topbar_workload" },
    "/assets":  { titleKey: "nav_assets",    subKey: "topbar_files" },
    "/profile":  { titleKey: "nav_profile",   subKey: "topbar_profile_sub" },
    "/settings":  { titleKey: "nav_settings",  subKey: "settings_team_desc" },
    "/tools/qr":           { titleKey: "nav_qr",        subKey: "topbar_qr_sub"        },
    "/tools/pomodoro":     { titleKey: "nav_pomodoro", subKey: "topbar_pomodoro_sub"  },
    "/videos":             { titleKey: "nav_videos",   subKey: "topbar_videos_sub"    },
    "/videos/schedule":    { titleKey: "nav_videos_schedule", subKey: "topbar_videos_schedule_sub" },
    "/videos/planning":    { titleKey: "nav_videos_planning", subKey: "topbar_videos_planning_sub" },
  };
  const meta = PAGE_META[location.pathname]
    || (location.pathname.startsWith("/videos/") ? { titleKey: "nav_videos", subKey: "topbar_videos_sub" } : null)
    || { titleKey: "nav_dashboard", subKey: "topbar_overview" };

  const userName  = user?.name  || "—";
  const userRole  = user?.role  || "";
  const userColor = user?.color || "#45a507";
  const userAvatar= user?.avatar || "?";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-wordmark">Cynch! workspace</div>
          <div className="sidebar-logo-sub">{t("sidebar_sub")}</div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">{t("nav_navigation")}</div>
          {navItems.map(({ labelKey, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
            >
              <Icon />
              {t(labelKey)}
              {labelKey === "nav_tasks" && openCount > 0 && (
                <span className="nav-badge">{openCount}</span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Video</div>
          <NavLink
            to="/videos"
            end
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <Film />
            Video Dashboard
          </NavLink>
          <NavLink
            to="/videos/schedule"
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <CalendarDays />
            Schedule
          </NavLink>
          <NavLink
            to="/videos/planning"
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <ClipboardList />
            Planning
          </NavLink>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">{t("nav_tools")}</div>
          <NavLink
            to="/tools/qr"
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <QrCode />
            {t("nav_qr")}
          </NavLink>
          <NavLink
            to="/tools/pomodoro"
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <Timer />
            {t("nav_pomodoro")}
          </NavLink>
          <NavLink
            to="/assets"
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <FolderOpen />
            {t("nav_assets")}
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <NavLink to="/settings" className="nav-item">
            <Settings />
            {t("nav_settings")}
          </NavLink>

          {/* User menu */}
          <div ref={menuRef} style={{ position: "relative" }}>
            {menuOpen && (
              <div style={{
                position: "absolute",
                bottom: "calc(100% + 6px)",
                left: 10, right: 10,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius)",
                overflow: "hidden",
                boxShadow: "0 -8px 32px rgba(0,0,0,0.5)",
              }}>
                {[
                  {
                    icon: UserCircle,
                    labelEn: "Profile", labelEs: "Perfil",
                    action: () => { navigate("/profile"); setMenuOpen(false); },
                  },
                  {
                    icon: LogOut,
                    labelEn: "Log out", labelEs: "Cerrar sesión",
                    action: () => { logout(); navigate("/login"); setMenuOpen(false); },
                    danger: true,
                  },
                ].map(({ icon: Icon, labelEn, labelEs, action, danger }) => (
                  <button
                    key={labelEn}
                    onClick={action}
                    style={{
                      width: "100%",
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 14px",
                      background: "transparent",
                      border: "none",
                      borderBottom: !danger ? "1px solid var(--border)" : "none",
                      cursor: "pointer",
                      color: danger ? "var(--red)" : "var(--text-secondary)",
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 11, letterSpacing: "0.06em",
                      textAlign: "left", transition: "all 0.12s",
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = "var(--bg-hover)";
                      e.currentTarget.style.color = danger ? "var(--red)" : "var(--text-primary)";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = danger ? "var(--red)" : "var(--text-secondary)";
                    }}
                  >
                    <Icon size={13} style={{ flexShrink: 0 }} />
                    {lang === "es" ? labelEs : labelEn}
                  </button>
                ))}
              </div>
            )}

            <div
              className="sidebar-user"
              onClick={() => setMenuOpen(o => !o)}
              style={{ background: menuOpen ? "var(--bg-elevated)" : "" }}
            >
              <div
                className="avatar"
                style={{ background: userColor + "22", color: userColor, border: `1px solid ${userColor}44` }}
              >
                {userAvatar}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="sidebar-user-name">{userName}</div>
                <div className="sidebar-user-role">{userRole}</div>
              </div>
              <ChevronUp
                size={12}
                style={{
                  color: "var(--text-muted)", flexShrink: 0,
                  transition: "transform 0.15s",
                  transform: menuOpen ? "rotate(0deg)" : "rotate(180deg)",
                }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{t(meta.titleKey)}</div>
            <div className="topbar-date mono" style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2, letterSpacing: "0.12em" }}>
              {t(meta.subKey)} — {todayString(lang)}
            </div>
          </div>

          <div className="topbar-search" style={{ marginLeft: "auto" }}>
            <Search size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <input placeholder={t("topbar_search")} />
          </div>

          {/* Language toggle */}
          <div style={{
            display: "flex", background: "var(--bg-card)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-xs)",
            overflow: "hidden", flexShrink: 0,
          }}>
            {["en", "es"].map((l) => (
              <button key={l} onClick={() => setLang(l)} style={{
                padding: "0 11px", height: 34,
                background: lang === l ? "var(--bg-elevated)" : "transparent",
                color: lang === l ? "var(--green)" : "var(--text-muted)",
                border: "none",
                borderRight: l === "en" ? "1px solid var(--border)" : "none",
                cursor: "pointer",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 10, fontWeight: 500, letterSpacing: "0.1em",
                textTransform: "uppercase", transition: "all 0.12s",
              }}>
                {l}
              </button>
            ))}
          </div>

          <div className="topbar-icon-btn">
            <Bell size={14} />
            <div className="notif-dot" />
          </div>
        </header>

        <div className="page-body">{children}</div>
      </div>

      {/* FAB backdrop — closes menu on outside click */}
      {fabOpen && (
        <div
          onClick={() => setFabOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 898 }}
        />
      )}

      {/* FAB */}
      <div ref={fabRef} style={{ position: "fixed", bottom: 28, right: 28, zIndex: 900 }}>
        {/* Menu above FAB */}
        {fabOpen && (
          <div style={{
            position: "absolute", bottom: "calc(100% + 12px)", right: 0,
            background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
            borderRadius: "var(--radius)", overflow: "hidden",
            boxShadow: "0 -8px 40px rgba(0,0,0,0.5)",
            minWidth: 180,
          }}>
            {[
              { label: lang === "es" ? "Nuevo proyecto" : "New project", action: () => { setShowNewProj(true); setFabOpen(false); } },
              { label: lang === "es" ? "Nueva tarea"   : "New task",    action: () => { setShowNewTask(true); setFabOpen(false); } },
            ].map(({ label, action }) => (
              <button key={label} onClick={action} style={{
                width: "100%", padding: "12px 18px", background: "none",
                border: "none", borderBottom: "1px solid var(--border)",
                cursor: "pointer", textAlign: "left",
                fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.9rem",
                letterSpacing: "0.06em", color: "var(--text-secondary)",
                transition: "all 0.1s",
              }}
                onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-card-hover)"; e.currentTarget.style.color = "var(--text-primary)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--text-secondary)"; }}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <button
          className="fab"
          onClick={() => setFabOpen(o => !o)}
          style={{ transform: fabOpen ? "rotate(45deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
        >
          <Plus size={20} />
        </button>
      </div>

      {showNewTask && <NewTaskDialog onClose={() => setShowNewTask(false)} />}
      {showNewProj && <NewProjectDialog onClose={() => setShowNewProj(false)} />}
      <SnackbarStack />
    </div>
  );
}
