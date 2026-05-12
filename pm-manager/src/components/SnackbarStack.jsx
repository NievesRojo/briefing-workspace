import { useState, useEffect } from "react";
import { Undo2, X } from "lucide-react";
import { useApp } from "../context/AppContext";

const DURATION = 5000;

function SnackbarItem({ item, onUndo, onDismiss }) {
  const [ms, setMs] = useState(DURATION);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const remaining = DURATION - (Date.now() - start);
      setMs(remaining > 0 ? remaining : 0);
    }, 80);
    return () => clearInterval(id);
  }, []);

  const pct = (ms / DURATION) * 100;
  const secs = Math.ceil(ms / 1000);
  const typeLabel = item.type === "project" ? "Project" : "Task";

  return (
    <div style={{
      background: "var(--bg-elevated)",
      border: "1px solid var(--border-strong)",
      borderRadius: "var(--radius)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      overflow: "hidden",
      minWidth: 320,
      maxWidth: 420,
    }}>
      {/* Countdown bar */}
      <div style={{ height: 2, background: "var(--border)" }}>
        <div style={{
          height: "100%",
          width: `${pct}%`,
          background: "var(--green)",
          transition: "width 0.08s linear",
        }} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase",
            color: "var(--text-muted)", marginBottom: 2,
          }}>
            {typeLabel} deleted · {secs}s
          </div>
          <div style={{
            fontSize: "0.9rem", color: "var(--text-primary)",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {item.label}
          </div>
        </div>

        <button
          onClick={() => onUndo(item.key)}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 12px", borderRadius: "var(--radius-sm)",
            background: "rgba(69,165,7,0.15)", border: "1px solid rgba(69,165,7,0.35)",
            color: "var(--green)", cursor: "pointer",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "0.78rem", letterSpacing: "0.08em",
            flexShrink: 0, transition: "all 0.12s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(69,165,7,0.25)"; e.currentTarget.style.borderColor = "rgba(69,165,7,0.6)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(69,165,7,0.15)"; e.currentTarget.style.borderColor = "rgba(69,165,7,0.35)"; }}
        >
          <Undo2 size={11} /> Undo
        </button>

        <button
          onClick={() => onDismiss(item.key)}
          title="Dismiss"
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--text-muted)", padding: 2, display: "flex",
            flexShrink: 0, transition: "color 0.12s",
          }}
          onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
          onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}

export default function SnackbarStack() {
  const { deletionQueue, undoDeletion, dismissDeletion } = useApp();

  if (!deletionQueue.length) return null;

  return (
    <div style={{
      position: "fixed",
      bottom: 28,
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 1100,
      display: "flex",
      flexDirection: "column",
      gap: 8,
      alignItems: "center",
      pointerEvents: "none",
    }}>
      {deletionQueue.map(item => (
        <div key={item.key} style={{ pointerEvents: "auto" }}>
          <SnackbarItem
            item={item}
            onUndo={undoDeletion}
            onDismiss={dismissDeletion}
          />
        </div>
      ))}
    </div>
  );
}
