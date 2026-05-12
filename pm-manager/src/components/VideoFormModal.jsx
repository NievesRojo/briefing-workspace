import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useVideos } from "../context/VideosContext";

const STATUS_LIST   = ["Posted", "In development", "Delayed", "Feedback", "In drive", "Change requested"];
const PRIORITY_LIST = ["Very Low", "Low", "Medium", "High"];
const APPROVAL_LIST = ["Approved", "Pending"];
const TYPE_LIST     = ["Social Media", "Internal Training", "Internal Promotion", "Mix"];

const inputStyle = {
  background: "var(--bg-elevated)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  fontSize: "1rem", padding: "9px 12px", outline: "none",
  fontFamily: "'Inter', sans-serif", transition: "border-color 0.12s", width: "100%",
};

const selectStyle = {
  ...inputStyle, colorScheme: "dark", cursor: "pointer",
};

function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{
        fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.82rem",
        letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-label)",
      }}>
        {label}
      </div>
      {children}
    </div>
  );
}

export default function VideoFormModal({ onClose, video, defaultValues }) {
  const { createVideo, updateVideo } = useVideos();
  const isEdit = Boolean(video);

  // Merge default values with existing video (for edit) or blank slate
  const base = isEdit ? video : (defaultValues || {});

  const [name,                setName]                = useState(base.name                || "");
  const [fullTitle,           setFullTitle]           = useState(base.fullTitle           || "");
  const [requestedBy,         setRequestedBy]         = useState(base.requestedBy         || "");
  const [type,                setType]                = useState(base.type                || "");
  const [approvalStatus,      setApprovalStatus]      = useState(base.approvalStatus      || "");
  const [priority,            setPriority]            = useState(base.priority            || "");
  const [status,              setStatus]              = useState(base.status              || "");
  const [startProductionDate, setStartProductionDate] = useState(base.startProductionDate || "");
  const [dueDate,             setDueDate]             = useState(base.dueDate             || "");
  const [postingWeek,         setPostingWeek]         = useState(base.postingWeek         || "");
  const [preProduction,       setPreProduction]       = useState(base.preProduction       || false);
  const [production,          setProduction]          = useState(base.production          || false);
  const [postProduction,      setPostProduction]      = useState(base.postProduction      || false);
  const [saving,              setSaving]              = useState(false);

  // Close on Escape
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function handleSubmit() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const fields = {
        name:                name.trim(),
        fullTitle:           fullTitle.trim()  || null,
        requestedBy:         requestedBy.trim() || null,
        type:                type               || null,
        approvalStatus:      approvalStatus     || null,
        priority:            priority           || null,
        status:              status             || null,
        startProductionDate: startProductionDate || null,
        dueDate:             dueDate            || null,
        postingWeek:         postingWeek.trim() || null,
        preProduction,
        production,
        postProduction,
      };

      if (isEdit) {
        await updateVideo(video.id, fields);
      } else {
        await createVideo(fields);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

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
          width: "100%", maxWidth: 640,
          background: "var(--bg-card)", border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius)", display: "flex", flexDirection: "column",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
          maxHeight: "90vh", overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 24px", borderBottom: "1px solid var(--border)",
          background: "var(--bg-surface)", borderRadius: "var(--radius) var(--radius) 0 0",
          flexShrink: 0,
        }}>
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-label)",
          }}>
            {isEdit ? "Edit Video" : "New Video"}
          </span>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", padding: 4 }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body — scrollable */}
        <div style={{ overflowY: "auto", padding: "24px 24px 20px", display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Name */}
          <Field label="Name *">
            <textarea
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
              placeholder="Video name…"
              rows={2}
              style={{
                ...inputStyle, resize: "none",
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: "1.3rem", fontWeight: 700, fontStyle: "italic",
                lineHeight: 1.3, padding: "10px 14px",
              }}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </Field>

          {/* Full title */}
          <Field label="Full Title">
            <input
              type="text"
              value={fullTitle}
              onChange={e => setFullTitle(e.target.value)}
              placeholder="Full video title…"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </Field>

          {/* Row: Requested By + Type */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Requested By">
              <input
                type="text"
                value={requestedBy}
                onChange={e => setRequestedBy(e.target.value)}
                placeholder="Name…"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </Field>
            <Field label="Type">
              <select value={type} onChange={e => setType(e.target.value)} style={selectStyle}>
                <option value="">— Select —</option>
                {TYPE_LIST.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          {/* Row: Approval Status + Priority */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Approval Status">
              <select value={approvalStatus} onChange={e => setApprovalStatus(e.target.value)} style={selectStyle}>
                <option value="">— Select —</option>
                {APPROVAL_LIST.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={priority} onChange={e => setPriority(e.target.value)} style={selectStyle}>
                <option value="">— Select —</option>
                {PRIORITY_LIST.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
          </div>

          {/* Row: Status + Posting Week */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Status">
              <select value={status} onChange={e => setStatus(e.target.value)} style={selectStyle}>
                <option value="">— Select —</option>
                {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Posting Week">
              <input
                type="text"
                value={postingWeek}
                onChange={e => setPostingWeek(e.target.value)}
                placeholder="e.g. May W2"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </Field>
          </div>

          {/* Row: Start Production Date + Due Date */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Start Production Date">
              <input
                type="date"
                value={startProductionDate}
                onChange={e => setStartProductionDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }}
              />
            </Field>
            <Field label="Due Date">
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }}
              />
            </Field>
          </div>

          {/* Production stages */}
          <Field label="Production Stages">
            <div style={{ display: "flex", gap: 20 }}>
              {[
                { field: "preProduction", label: "Pre-production",  value: preProduction,  set: setPreProduction },
                { field: "production",    label: "Production",      value: production,     set: setProduction },
                { field: "postProduction",label: "Post-production", value: postProduction, set: setPostProduction },
              ].map(({ field, label, value, set }) => (
                <label
                  key={field}
                  style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "var(--text-secondary)" }}
                >
                  <div
                    onClick={() => set(v => !v)}
                    style={{
                      width: 16, height: 16, borderRadius: 3,
                      border: `2px solid ${value ? "var(--green)" : "var(--border)"}`,
                      background: value ? "rgba(74,222,128,0.15)" : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer", flexShrink: 0,
                    }}
                  >
                    {value && (
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                        <path d="M1.5 4.5L3.5 6.5L7.5 2.5" stroke="var(--green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  {label}
                </label>
              ))}
            </div>
          </Field>
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          padding: "14px 24px", borderTop: "1px solid var(--border)",
          flexShrink: 0,
        }}>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || saving}
            className="btn btn-primary"
            style={{ opacity: !name.trim() || saving ? 0.5 : 1 }}
          >
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Video")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
