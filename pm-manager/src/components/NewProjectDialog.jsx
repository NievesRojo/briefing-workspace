import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useApp } from "../context/AppContext";

const BILLING_OPTIONS = [
  { value: "none",        label: "Internal" },
  { value: "billable",    label: "Billable" },
  { value: "invoiceable", label: "Invoiceable" },
];

const COLOR_SWATCHES = [
  "#15a089", "#f0b429", "#e55353", "#8a8af0",
  "#45a507", "#f06a1b", "#2196f3", "#e91e9a",
  "#00bcd4", "#9c27b0", "#ff5722", "#607d8b",
];

const inputStyle = {
  background: "var(--bg-elevated)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  fontSize: "1rem", padding: "9px 12px", outline: "none",
  fontFamily: "'Inter', sans-serif", transition: "border-color 0.12s", width: "100%",
};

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

export default function NewProjectDialog({ onClose, project, onCreated }) {
  const { createProject, updateProject } = useApp();
  const isEdit = Boolean(project);

  const [name,        setName]        = useState(project?.name        ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [client,      setClient]      = useState(project?.client      ?? "");
  const [billing,     setBilling]     = useState(project?.billing     ?? "none");
  const [color,       setColor]       = useState(project?.color       ?? "#15a089");
  const [saving,      setSaving]      = useState(false);

  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function submit() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (isEdit) {
        await updateProject(project.id, { name: name.trim(), description, client, billing, color });
      } else {
        const created = await createProject({ name: name.trim(), description, client, billing, color });
        onCreated?.(created);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(8,10,9,0.75)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: "100%", maxWidth: 480,
        background: "var(--bg-card)", border: "1px solid var(--border-strong)",
        borderRadius: "var(--radius)", display: "flex", flexDirection: "column",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        borderTop: `3px solid ${color}`,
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
          }}>{isEdit ? "Edit Project" : "New Project"}</span>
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

          {/* Name */}
          <Field label="Project name">
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") submit(); }}
              placeholder="Project name…"
              style={{
                ...inputStyle,
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: "1.4rem", fontWeight: 700, fontStyle: "italic",
                padding: "10px 14px",
              }}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </Field>

          {/* Client + Billing */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Client">
              <input
                value={client}
                onChange={e => setClient(e.target.value)}
                placeholder="Client name…"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </Field>

            <Field label="Billing">
              <select
                value={billing}
                onChange={e => setBilling(e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark", cursor: "pointer" }}
              >
                {BILLING_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Description */}
          <Field label="Description">
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Short project description…"
              rows={3}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </Field>

          {/* Color */}
          <Field label="Color">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {COLOR_SWATCHES.map(c => (
                <button key={c} onClick={() => setColor(c)} style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: c, border: "none", cursor: "pointer",
                  outline: color === c ? `2px solid ${c}` : "2px solid transparent",
                  outlineOffset: 2, transition: "outline 0.1s",
                  boxShadow: color === c ? `0 0 8px ${c}80` : "none",
                }} />
              ))}
            </div>
          </Field>
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          padding: "14px 24px", borderTop: "1px solid var(--border)",
        }}>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button
            onClick={submit}
            disabled={!name.trim() || saving}
            className="btn btn-primary"
            style={{ opacity: !name.trim() || saving ? 0.5 : 1 }}
          >
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Project")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
