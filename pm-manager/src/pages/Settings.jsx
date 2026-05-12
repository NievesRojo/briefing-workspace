import { useState } from "react";
import { Plus, Check, X, Pencil, Eye, EyeOff } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";

const COLOR_OPTIONS = [
  "#ff5959","#ee6408","#c08b06","#45a507",
  "#15a089","#269aec","#8a8af0","#c26ff3",
  "#f553ac","#9b8e8e","#8195a8","#968e9b",
];

const EMPTY_ROW = { name: "", email: "", title: "", department: "", role: "Member", capacity: 40, color: "#8a8af0" };

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase() || "?";
}

function ColorDot({ color, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 16, height: 16, borderRadius: "50%", background: color, border: "none",
        cursor: "pointer", flexShrink: 0, outline: selected ? `2px solid ${color}` : "none",
        outlineOffset: 2, opacity: selected ? 1 : 0.7,
      }}
    />
  );
}

function EditableRow({ member, onSave, onCancel, isNew, t }) {
  const [form, setForm] = useState({ ...member, password: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  async function handleSave() {
    if (!form.name.trim()) { setError("Name is required."); return; }
    if (!form.email.trim()) { setError("Email is required."); return; }
    setSaving(true);
    try { await onSave(form); }
    catch (e) { setError(e.message); setSaving(false); }
  }

  const cellStyle = { padding: "6px 8px", verticalAlign: "middle" };
  const inputStyle = {
    background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
    borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
    fontSize: 11, padding: "4px 7px", width: "100%", outline: "none",
    fontFamily: "inherit",
  };

  return (
    <>
      <tr style={{ background: "var(--bg-card-hover)" }}>
        {/* Avatar preview */}
        <td style={{ ...cellStyle, width: 40 }}>
          <div className="avatar avatar-sm"
            style={{ background: form.color + "18", color: form.color, border: `1px solid ${form.color}30` }}>
            {form.name ? getInitials(form.name) : "?"}
          </div>
        </td>
        <td style={cellStyle}>
          <input style={inputStyle} value={form.name} onChange={e => set("name", e.target.value)} placeholder="Full name" />
        </td>
        <td style={cellStyle}>
          <input style={inputStyle} value={form.email} onChange={e => set("email", e.target.value)} placeholder="email@example.com" />
        </td>
        <td style={cellStyle}>
          <input style={inputStyle} value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Designer" />
        </td>
        <td style={cellStyle}>
          <input style={inputStyle} value={form.department} onChange={e => set("department", e.target.value)} placeholder="e.g. Design" />
        </td>
        <td style={cellStyle}>
          <select
            style={{ ...inputStyle, width: "auto" }}
            value={form.role}
            onChange={e => set("role", e.target.value)}
          >
            <option value="Admin">{t("settings_role_admin")}</option>
            <option value="Member">{t("settings_role_member")}</option>
          </select>
        </td>
        <td style={cellStyle}>
          <input style={{ ...inputStyle, width: 60 }} type="number" min={1} max={80}
            value={form.capacity} onChange={e => set("capacity", e.target.value)} />
        </td>
        <td style={cellStyle}>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", maxWidth: 120 }}>
            {COLOR_OPTIONS.map(c => (
              <ColorDot key={c} color={c} selected={form.color === c} onClick={() => set("color", c)} />
            ))}
          </div>
        </td>
        <td style={cellStyle}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              style={{ ...inputStyle, paddingRight: 26 }}
              type={showPw ? "text" : "password"}
              value={form.password}
              onChange={e => set("password", e.target.value)}
              placeholder={isNew ? "Set password" : "New password"}
            />
            <button
              type="button"
              onClick={() => setShowPw(v => !v)}
              style={{ position: "absolute", right: 6, background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0, display: "flex" }}
            >
              {showPw ? <EyeOff size={11} /> : <Eye size={11} />}
            </button>
          </div>
        </td>
        <td style={{ ...cellStyle, whiteSpace: "nowrap" }}>
          <div style={{ display: "flex", gap: 5 }}>
            <button className="btn btn-primary" style={{ padding: "4px 10px", fontSize: 10 }}
              onClick={handleSave} disabled={saving}>
              <Check size={10} /> {t("settings_save")}
            </button>
            <button className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }} onClick={onCancel}>
              <X size={12} />
            </button>
          </div>
          {error && <div style={{ fontSize: 9, color: "var(--red)", marginTop: 3 }}>{error}</div>}
          {isNew && <div style={{ fontSize: 9, color: "var(--text-muted)", marginTop: 3 }}>{t("settings_default_pw")}</div>}
        </td>
      </tr>
    </>
  );
}

function MemberRow({ member, onEdit, t }) {
  const [showPw, setShowPw] = useState(false);
  const cellStyle = { padding: "11px 8px", verticalAlign: "middle" };
  return (
    <tr style={{ borderBottom: "1px solid var(--border)", transition: "background 0.1s" }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
      onMouseLeave={e => e.currentTarget.style.background = ""}>
      <td style={{ ...cellStyle, width: 40 }}>
        <div className="avatar avatar-sm"
          style={{ background: member.color + "18", color: member.color, border: `1px solid ${member.color}30` }}>
          {member.avatar}
        </div>
      </td>
      <td style={{ ...cellStyle, fontWeight: 500, fontSize: 14 }}>{member.name}</td>
      <td style={{ ...cellStyle, fontSize: 11, color: "var(--text-secondary)" }}>{member.email}</td>
      <td style={{ ...cellStyle }}>
        <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{member.title || <span style={{ color: "var(--text-muted)" }}>—</span>}</span>
      </td>
      <td style={{ ...cellStyle }}>
        <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{member.department || <span style={{ color: "var(--text-muted)" }}>—</span>}</span>
      </td>
      <td style={{ ...cellStyle }}>
        <span className={`tag ${member.role === "Admin" ? "tag-gold" : "tag-green"}`}>{member.role}</span>
      </td>
      <td style={{ ...cellStyle }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 14 }}>{member.capacity}h</span>
      </td>
      <td style={{ ...cellStyle }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: member.color }} />
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "var(--text-muted)" }}>{member.color}</span>
        </div>
      </td>
      <td style={{ ...cellStyle }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.05em", minWidth: 70 }}>
            {member.plainPw
              ? (showPw ? member.plainPw : "•".repeat(Math.min(member.plainPw.length, 10)))
              : <span style={{ color: "var(--text-muted)" }}>—</span>
            }
          </span>
          {member.plainPw && (
            <button
              onClick={() => setShowPw(v => !v)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0, display: "flex" }}
            >
              {showPw ? <EyeOff size={11} /> : <Eye size={11} />}
            </button>
          )}
        </div>
      </td>
      <td style={{ ...cellStyle }}>
        <button className="btn btn-ghost" style={{ padding: "3px 10px", fontSize: 10 }} onClick={() => onEdit(member.id)}>
          <Pencil size={10} /> {t("settings_edit")}
        </button>
      </td>
    </tr>
  );
}

export default function Settings() {
  const { t } = useLang();
  const { user, teamMembers, updateMember, createMember } = useApp();
  const [editingId, setEditingId] = useState(null);
  const [addingNew, setAddingNew]  = useState(false);

  if (!user) return null;

  async function handleSaveExisting(id, fields) {
    await updateMember(id, fields);
    setEditingId(null);
  }

  async function handleSaveNew(fields) {
    await createMember(fields);
    setAddingNew(false);
  }

  const isAdmin = user.role === "Admin";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>

      {/* Team Members — admin only */}
      {isAdmin ? (
        <section>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.1, marginBottom: 4 }}>
                {t("settings_team_section")}
              </div>
              <div className="label">{t("settings_team_desc")}</div>
            </div>
            {!addingNew && (
              <button className="btn btn-primary" onClick={() => { setAddingNew(true); setEditingId(null); }}>
                <Plus size={12} /> {t("settings_add_member")}
              </button>
            )}
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["", "settings_col_name","settings_col_email","settings_col_title","settings_col_dept","settings_col_role","settings_col_capacity","settings_col_color","settings_col_password",""].map((k, i) => (
                    <th key={i} style={{ padding: "10px 8px", textAlign: "left" }}>
                      {k && <span className="label" style={{ fontSize: 14 }}>{t(k)}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teamMembers.map(m =>
                  editingId === m.id ? (
                    <EditableRow
                      key={m.id}
                      member={m}
                      onSave={fields => handleSaveExisting(m.id, fields)}
                      onCancel={() => setEditingId(null)}
                      isNew={false}
                      t={t}
                    />
                  ) : (
                    <MemberRow key={m.id} member={m} onEdit={id => { setEditingId(id); setAddingNew(false); }} t={t} />
                  )
                )}
                {addingNew && (
                  <EditableRow
                    key="new"
                    member={EMPTY_ROW}
                    onSave={handleSaveNew}
                    onCancel={() => setAddingNew(false)}
                    isNew={true}
                    t={t}
                  />
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="empty-state">
          <span className="label">{t("settings_admin_only")}</span>
        </div>
      )}

    </div>
  );
}
