import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Play, Pause, RotateCcw, SkipForward, MoreHorizontal, Plus, Check, X } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";

const MODES = [
  { key: "focus", label: "Pomodoro",    labelEs: "Pomodoro",       defaultMin: 25, hex: "#e05252" },
  { key: "short", label: "Short Break", labelEs: "Descanso corto", defaultMin: 5,  hex: "#4a9ede" },
  { key: "long",  label: "Long Break",  labelEs: "Descanso largo", defaultMin: 15, hex: "#9b7fe8" },
];

function pad(n) { return String(n).padStart(2, "0"); }

// ── Kitchen-timer tomato illustration ────────────────────────────────────────
function TomatoSVG({ color }) {
  // Layout constants
  const cx = 122, cy = 158;   // body center
  const OR = 90;               // outer ring radius
  const leafCx = 122;
  const leafCy = cy - OR + 8; // just inside the top of the body ≈ 76

  // ── 6 calyx leaves radiating from leafCx, leafCy ──────────────────────────
  // angleClock: 0 = up, positive clockwise
  function leafPath(angleClock, length, width) {
    const θ  = (angleClock * Math.PI) / 180;
    const dx = Math.sin(θ);   // main axis direction x in SVG
    const dy = -Math.cos(θ);  // main axis direction y in SVG
    const px = Math.cos(θ);   // perpendicular x
    const py = Math.sin(θ);   // perpendicular y
    const tx  = leafCx + length * dx;
    const ty  = leafCy + length * dy;
    const mx  = leafCx + 0.5 * length * dx;
    const my  = leafCy + 0.5 * length * dy;
    const c1x = mx + (width / 2) * px, c1y = my + (width / 2) * py;
    const c2x = mx - (width / 2) * px, c2y = my - (width / 2) * py;
    return `M ${leafCx} ${leafCy} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${leafCx} ${leafCy} Z`;
  }

  return (
    <svg
      viewBox="0 0 244 266"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: "100%", maxWidth: 270 }}
    >
      {/* ── Stem ── */}
      <line
        x1={leafCx} y1={leafCy - 4}
        x2={leafCx} y2={leafCy - 54}
        stroke={color} strokeWidth="6" strokeLinecap="round"
      />

      {/* ── Outer body circle ── */}
      <circle cx={cx} cy={cy} r={OR} stroke={color} strokeWidth="3" />

      {/* ── 6 calyx leaves ── */}
      {[0, 60, 120, 180, 240, 300].map((angle, i) => (
        <path
          key={i}
          d={leafPath(angle, 40, 15)}
          stroke={color} strokeWidth="2.2"
        />
      ))}
    </svg>
  );
}

// ── Task picker dropdown ──────────────────────────────────────────────────────
function TaskPicker({ anchorRef, onSelect, onClose, availableTasks, lang }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => {
    if (!anchorRef.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: r.left, width: r.width });
  }, [anchorRef]);

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target) &&
          anchorRef.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose, anchorRef]);

  return createPortal(
    <div ref={ref} style={{
      position: "fixed", zIndex: 2000,
      top: pos.top, left: pos.left, width: pos.width,
      background: "var(--bg-elevated)", border: "1px solid var(--border-strong)",
      borderRadius: "var(--radius-sm)", overflow: "hidden",
      boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
      maxHeight: 260, overflowY: "auto",
    }}>
      {availableTasks.length === 0 ? (
        <div style={{
          padding: "16px 14px", fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center",
          letterSpacing: "0.06em",
        }}>
          {lang === "es" ? "Sin tareas disponibles" : "No tasks available"}
        </div>
      ) : availableTasks.map(task => (
        <button
          key={task.id}
          onClick={() => onSelect(task)}
          style={{
            width: "100%", padding: "10px 14px", background: "none",
            border: "none", borderBottom: "1px solid var(--border)",
            cursor: "pointer", textAlign: "left", display: "flex",
            flexDirection: "column", gap: 3, transition: "background 0.1s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "var(--bg-card-hover)"}
          onMouseLeave={e => e.currentTarget.style.background = "none"}
        >
          <span style={{ fontSize: "0.9rem", color: "var(--text-primary)", lineHeight: 1.3 }}>
            {task.title}
          </span>
          {task.project && (
            <span style={{
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.72rem",
              color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase",
            }}>
              {task.project}
            </span>
          )}
        </button>
      ))}
    </div>,
    document.body
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Pomodoro() {
  const { lang } = useLang();
  const { user, tasks } = useApp();

  const [durations, setDurations] = useState(
    Object.fromEntries(MODES.map(m => [m.key, m.defaultMin * 60]))
  );
  const [modeIdx,  setModeIdx]  = useState(0);
  const [timeLeft, setTimeLeft] = useState(durations["focus"]);
  const [running,  setRunning]  = useState(false);
  const [focusDone, setFocusDone] = useState(0);

  const [sessionTasks,    setSessionTasks]    = useState([]);
  const [showPicker,      setShowPicker]      = useState(false);
  const [editingDur,      setEditingDur]      = useState(null); // mode key being edited
  const [draftMin,        setDraftMin]        = useState("");
  const addBtnRef = useRef(null);

  const intervalRef   = useRef(null);
  const modeRef       = useRef(MODES[0]);
  const startTimeRef  = useRef(null);
  const startValueRef = useRef(0);

  const mode     = MODES[modeIdx];
  const total    = durations[mode.key];
  const mins     = Math.floor(timeLeft / 60);
  const secs     = timeLeft % 60;

  const availableTasks = tasks.filter(t =>
    t.assignedTo?.includes(user?.id) &&
    t.status !== "Completed" &&
    !sessionTasks.find(st => st.id === t.id)
  );

  function selectMode(idx) {
    clearInterval(intervalRef.current);
    modeRef.current = MODES[idx];
    setModeIdx(idx);
    setTimeLeft(durations[MODES[idx].key]);
    setRunning(false);
  }

  function reset() {
    clearInterval(intervalRef.current);
    setRunning(false);
    setTimeLeft(durations[mode.key]);
  }

  function skip() {
    const nextIdx = modeIdx === 0
      ? ((focusDone + 1) % 4 === 0 ? 2 : 1)
      : 0;
    selectMode(nextIdx);
  }

  useEffect(() => {
    if (!running) { clearInterval(intervalRef.current); return; }
    startTimeRef.current  = Date.now();
    startValueRef.current = timeLeft;
    intervalRef.current = setInterval(() => {
      const elapsed   = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = Math.max(0, startValueRef.current - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(intervalRef.current);
        setRunning(false);
        if (modeRef.current.key === "focus") setFocusDone(n => n + 1);
      }
    }, 500);
    return () => clearInterval(intervalRef.current);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  function startEditDur(key) {
    if (running) return;
    setEditingDur(key);
    setDraftMin(String(durations[key] / 60));
  }

  function commitDur(key) {
    const val = Math.min(99, Math.max(1, parseInt(draftMin, 10) || 1));
    const secs = val * 60;
    setDurations(prev => ({ ...prev, [key]: secs }));
    if (MODES[modeIdx].key === key) {
      clearInterval(intervalRef.current);
      setRunning(false);
      setTimeLeft(secs);
    }
    setEditingDur(null);
  }

  function addTask(task) {
    setSessionTasks(prev => [...prev, { id: task.id, title: task.title, done: false }]);
    setShowPicker(false);
  }

  function toggleTask(id) {
    setSessionTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  function removeTask(id) {
    setSessionTasks(prev => prev.filter(t => t.id !== id));
  }

  const sessionLabel = modeIdx === 0
    ? (lang === "es" ? "¡Momento de enfocarse!" : "Time to focus!")
    : modeIdx === 1
    ? (lang === "es" ? "¡Descansa un momento!" : "Time for a short break!")
    : (lang === "es" ? "¡Tómate un buen descanso!" : "Time for a long break!");

  return (
    <div style={{ display: "flex", gap: 40, alignItems: "flex-start", minHeight: "60vh" }}>

      {/* ── Left: Tomato illustration ── */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        paddingTop: 20, minHeight: 480,
      }}>
        <TomatoSVG color={mode.hex} />

        {/* Mode label */}
        <div style={{
          marginTop: 18,
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontSize: "1.5rem", fontWeight: 700, fontStyle: "italic",
          color: mode.hex, letterSpacing: "-0.01em", opacity: 0.85,
        }}>
          {lang === "es" ? mode.labelEs : mode.label}
        </div>

        {/* Cycle dots */}
        <div style={{ display: "flex", gap: 10, marginTop: 14, alignItems: "center" }}>
          {[0, 1, 2, 3].map(i => {
            const filled = i < (focusDone % 4);
            return (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: "50%",
                background: filled ? mode.hex : "var(--border)",
                border: `1px solid ${filled ? mode.hex : "transparent"}`,
                boxShadow: filled ? `0 0 6px ${mode.hex}` : "none",
                transition: "all 0.3s",
              }} />
            );
          })}
          <span style={{
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.78rem",
            color: "var(--text-muted)", letterSpacing: "0.12em", marginLeft: 4,
          }}>
            {focusDone % 4} / 4
          </span>
        </div>
      </div>

      {/* ── Right: Timer card ── */}
      <div style={{ width: 380, flexShrink: 0 }}>
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-strong)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          boxShadow: "0 8px 48px rgba(0,0,0,0.35)",
        }}>

          {/* Mode tabs */}
          <div style={{ display: "flex", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
            {MODES.map((m, i) => (
              <button key={m.key} onClick={() => selectMode(i)} style={{
                flex: 1, padding: "11px 4px",
                background: modeIdx === i ? `${m.hex}18` : "transparent",
                color: modeIdx === i ? m.hex : "var(--text-muted)",
                border: "none",
                borderBottom: modeIdx === i ? `2px solid ${m.hex}` : "2px solid transparent",
                cursor: "pointer",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.72rem", fontWeight: 500, letterSpacing: "0.08em",
                textTransform: "uppercase", transition: "all 0.15s",
              }}>
                {lang === "es" ? m.labelEs : m.label}
              </button>
            ))}
          </div>

          {/* Timer area */}
          <div style={{
            padding: "40px 32px 30px",
            background: `${mode.hex}09`,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 22,
          }}>
            <div style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 76, fontWeight: 400, letterSpacing: "-0.05em",
              lineHeight: 1, color: "var(--text-primary)",
              textShadow: `0 0 40px ${mode.hex}30`,
            }}>
              {pad(mins)}:{pad(secs)}
            </div>

            {/* Progress bar */}
            <div style={{ width: "100%", height: 3, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 99, background: mode.hex,
                width: `${total > 0 ? (1 - timeLeft / total) * 100 : 0}%`,
                transition: running ? "width 1s linear" : "none",
                boxShadow: `0 0 8px ${mode.hex}80`,
              }} />
            </div>

            {/* Start / Pause button */}
            <button
              onClick={() => setRunning(r => !r)}
              style={{
                width: "100%", padding: "15px",
                background: running ? "transparent" : mode.hex,
                border: `2px solid ${mode.hex}`,
                borderRadius: "var(--radius-sm)",
                color: running ? mode.hex : "#0a0d0a",
                cursor: "pointer",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.85rem", fontWeight: 500, letterSpacing: "0.18em",
                textTransform: "uppercase",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                transition: "all 0.15s",
              }}
            >
              {running
                ? <><Pause size={14} /> {lang === "es" ? "Pausar" : "Pause"}</>
                : <><Play size={14} style={{ marginLeft: 2 }} /> {lang === "es" ? "Iniciar" : "Start"}</>
              }
            </button>

            {/* Reset + Skip */}
            <div style={{ display: "flex", gap: 20 }}>
              {[
                { label: lang === "es" ? "Reiniciar" : "Reset", icon: <RotateCcw size={11} />, action: reset },
                { label: lang === "es" ? "Saltar" : "Skip",    icon: <SkipForward size={11} />, action: skip },
              ].map(({ label, icon, action }) => (
                <button key={label} onClick={action} style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "var(--text-muted)", display: "flex", alignItems: "center",
                  gap: 5, fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "0.72rem", letterSpacing: "0.1em", textTransform: "uppercase",
                  transition: "color 0.12s", padding: "4px 0",
                }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--text-secondary)"}
                  onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                >
                  {icon} {label}
                </button>
              ))}
            </div>

            {/* Duration editors */}
            <div style={{
              width: "100%", display: "flex",
              borderTop: "1px solid var(--border)", paddingTop: 18, gap: 0,
            }}>
              {MODES.map((m, i) => (
                <div key={m.key} style={{
                  flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                  borderRight: i < MODES.length - 1 ? "1px solid var(--border)" : "none",
                }}>
                  <span style={{
                    fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.68rem",
                    letterSpacing: "0.1em", textTransform: "uppercase",
                    color: modeIdx === i ? m.hex : "var(--text-muted)",
                  }}>
                    {lang === "es" ? m.labelEs : m.label}
                  </span>

                  {editingDur === m.key ? (
                    <input
                      autoFocus
                      type="number"
                      min="1" max="99"
                      value={draftMin}
                      onChange={e => setDraftMin(e.target.value)}
                      onBlur={() => commitDur(m.key)}
                      onKeyDown={e => {
                        if (e.key === "Enter") commitDur(m.key);
                        if (e.key === "Escape") setEditingDur(null);
                      }}
                      style={{
                        width: 50, background: "var(--bg-elevated)",
                        border: `1px solid ${m.hex}`,
                        borderRadius: "var(--radius-xs)",
                        color: m.hex, textAlign: "center",
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: "1rem", padding: "3px 6px", outline: "none",
                      }}
                    />
                  ) : (
                    <span
                      onClick={() => startEditDur(m.key)}
                      title={running ? undefined : (lang === "es" ? "Clic para editar" : "Click to edit")}
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: "1.3rem", letterSpacing: "-0.02em",
                        color: modeIdx === i ? m.hex : "var(--text-secondary)",
                        cursor: running ? "default" : "text",
                        borderBottom: running ? "none" : "1px dashed currentColor",
                        lineHeight: 1, opacity: running && modeIdx !== i ? 0.4 : 1,
                        transition: "opacity 0.2s",
                      }}
                    >
                      {durations[m.key] / 60}m
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Session counter */}
          <div style={{
            padding: "13px 24px",
            borderTop: "1px solid var(--border)",
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{
              fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.8rem",
              color: mode.hex, letterSpacing: "0.1em",
            }}>
              #{focusDone + 1}
            </span>
            <span style={{ fontSize: "0.95rem", color: "var(--text-secondary)" }}>
              {sessionLabel}
            </span>
          </div>

          {/* Tasks section */}
          <div style={{ borderTop: "1px solid var(--border)", padding: "18px 24px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{
                fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.8rem",
                letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-label)",
              }}>
                {lang === "es" ? "Tareas" : "Tasks"}
              </span>
              <button style={{
                background: "none", border: "none", cursor: "pointer",
                color: "var(--text-muted)", display: "flex", padding: 4, borderRadius: 3,
                transition: "color 0.12s",
              }}
                onMouseEnter={e => e.currentTarget.style.color = "var(--text-secondary)"}
                onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
              >
                <MoreHorizontal size={14} />
              </button>
            </div>

            {sessionTasks.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", marginBottom: 10 }}>
                {sessionTasks.map(task => (
                  <div key={task.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "8px 0", borderBottom: "1px solid var(--border)",
                  }}>
                    <button onClick={() => toggleTask(task.id)} style={{
                      width: 18, height: 18, borderRadius: 3, flexShrink: 0,
                      background: task.done ? `${mode.hex}22` : "transparent",
                      border: `1.5px solid ${task.done ? mode.hex : "var(--border-strong)"}`,
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.12s",
                    }}>
                      {task.done && <Check size={10} style={{ color: mode.hex }} />}
                    </button>
                    <span style={{
                      flex: 1, fontSize: "0.9rem",
                      color: task.done ? "var(--text-muted)" : "var(--text-secondary)",
                      textDecoration: task.done ? "line-through" : "none",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {task.title}
                    </span>
                    <button onClick={() => removeTask(task.id)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "var(--text-muted)", display: "flex", padding: 2, flexShrink: 0,
                      transition: "color 0.12s",
                    }}
                      onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
                      onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              ref={addBtnRef}
              onClick={() => setShowPicker(o => !o)}
              style={{
                width: "100%", padding: "11px",
                background: "transparent",
                border: `1.5px dashed ${showPicker ? mode.hex : "var(--border-strong)"}`,
                borderRadius: "var(--radius-sm)", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.78rem", letterSpacing: "0.1em", textTransform: "uppercase",
                color: showPicker ? mode.hex : "var(--text-muted)",
                transition: "all 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = mode.hex; e.currentTarget.style.color = mode.hex; }}
              onMouseLeave={e => { if (!showPicker) { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.color = "var(--text-muted)"; } }}
            >
              <Plus size={12} />
              {lang === "es" ? "Agregar tarea" : "Add Task"}
            </button>
          </div>
        </div>
      </div>

      {showPicker && (
        <TaskPicker
          anchorRef={addBtnRef}
          onSelect={addTask}
          onClose={() => setShowPicker(false)}
          availableTasks={availableTasks}
          lang={lang}
        />
      )}
    </div>
  );
}
