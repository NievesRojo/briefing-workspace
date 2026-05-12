import { useState, useEffect, useRef, useCallback } from "react";
import QRCodeStyling from "qr-code-styling";
import { Download } from "lucide-react";
import { useLang } from "../i18n/LangContext";

// ── SVG rounded-rect path helper (used by icons + post-render) ───────────────

function rrPath(x, y, w, h, rx) {
  const r = Math.min(rx, w / 2, h / 2);
  return `M ${x+r} ${y} H ${x+w-r} A ${r} ${r} 0 0 1 ${x+w} ${y+r} V ${y+h-r} A ${r} ${r} 0 0 1 ${x+w-r} ${y+h} H ${x+r} A ${r} ${r} 0 0 1 ${x} ${y+h-r} V ${y+r} A ${r} ${r} 0 0 1 ${x+r} ${y} Z`;
}

function circlePath(cx, cy, r) {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
}

function starPath(cx, cy, outerR, innerR, points = 4) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${i === 0 ? "M" : "L"} ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`);
  }
  return pts.join(" ") + " Z";
}

// ── Style option icons ────────────────────────────────────────────────────────

function DotIcon({ type, color = "currentColor" }) {
  const s = 6, g = 3, n = 3;
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const x = c * (s + g), y = r * (s + g);
    if (type === "dots")
      cells.push(<circle key={`${r}${c}`} cx={x + s/2} cy={y + s/2} r={s/2} fill={color} />);
    else if (type === "irregular") {
      // Each cell gets a unique rx + slight size / offset variation for an organic look
      const seed  = r * 3 + c;
      const rx    = [0, 1, s * 0.4, s * 0.15, 0, s * 0.5, s * 0.2, 1, s * 0.3][seed];
      const dw    = [0, -1, 0, 1, -1, 0, 1, 0, -1][seed];
      const dh    = [1, 0, -1, 0, 1, -1, 0, 1, 0][seed];
      const rot   = [12, 0, 30, -10, 0, 20, 45, -15, 0][seed];
      const cx    = x + (s + dw) / 2, cy = y + (s + dh) / 2;
      cells.push(
        <rect key={`${r}${c}`} x={x} y={y} width={s + dw} height={s + dh} rx={rx} fill={color}
          transform={`rotate(${rot},${cx},${cy})`} />
      );
    }
    else if (type === "rounded")
      cells.push(<rect key={`${r}${c}`} x={x} y={y} width={s} height={s} rx={s * 0.25} fill={color} />);
    else if (type === "classy") {
      cells.push(<rect key={`${r}${c}`} x={x} y={y} width={s} height={s} rx={0} fill={color}
        transform={`rotate(${(r * n + c) % 2 === 0 ? 0 : 0} ${x + s/2} ${y + s/2})`} />);
      cells.push(<rect key={`${r}${c}c`} x={x + s * 0.55} y={y} width={s * 0.45} height={s * 0.45}
        rx={s * 0.1} fill="var(--bg-card)" />);
    } else if (type === "classy-rounded") {
      cells.push(<rect key={`${r}${c}`} x={x} y={y} width={s} height={s} rx={s * 0.2} fill={color} />);
      cells.push(<rect key={`${r}${c}c`} x={x + s * 0.5} y={y} width={s * 0.5} height={s * 0.5}
        rx={s * 0.2} fill="var(--bg-card)" />);
    } else {
      cells.push(<rect key={`${r}${c}`} x={x} y={y} width={s} height={s} rx={0} fill={color} />);
    }
  }
  const total = (n - 1) * (s + g) + s;
  return <svg width={total} height={total} viewBox={`0 0 ${total} ${total}`}>{cells}</svg>;
}

function CornerSquareIcon({ type, color = "currentColor" }) {
  const size = 20, thickness = 3, half = size / 2;
  if (type === "dot")
    return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={half} cy={half} r={half - 1} stroke={color} strokeWidth={thickness} fill="none" />
    </svg>;
  if (type === "irregular") {
    const cx = size / 2, cy = size / 2;
    const outerR = size / 2 - 1, innerR = outerR * 0.48;
    const outer = starPath(cx, cy, outerR, innerR, 4);
    const inner = starPath(cx, cy, outerR - thickness, innerR - thickness * 0.55, 4);
    return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path fillRule="evenodd" fill={color} d={`${outer} ${inner}`} />
    </svg>;
  }
  const rx = type === "extra-rounded" ? 5 : 0;
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
    <rect x={1} y={1} width={size-2} height={size-2} rx={rx} stroke={color} strokeWidth={thickness} fill="none" />
  </svg>;
}

function CornerDotIcon({ type, color = "currentColor" }) {
  const size = 14, half = size / 2;
  if (type === "dot")
    return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={half} cy={half} r={half} fill={color} />
    </svg>;
  if (type === "irregular") {
    const cx = size / 2, cy = size / 2;
    return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={starPath(cx, cy, cx - 0.5, cx * 0.45, 4)} fill={color} />
    </svg>;
  }
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
    <rect x={0} y={0} width={size} height={size} rx={1} fill={color} />
  </svg>;
}

// ── Option button ─────────────────────────────────────────────────────────────

function StyleBtn({ active, onClick, children, title }) {
  return (
    <button onClick={onClick} title={title}
      style={{
        width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center",
        background: active ? "var(--bg-elevated)" : "var(--bg-card)",
        border: `1px solid ${active ? "var(--green)" : "var(--border)"}`,
        borderRadius: "var(--radius-sm)", cursor: "pointer",
        color: active ? "var(--green)" : "var(--text-secondary)",
        transition: "all 0.12s",
        outline: active ? `1px solid var(--green)` : "none",
        outlineOffset: 1,
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.borderColor = "var(--border-strong)"; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.borderColor = "var(--border)"; }}
    >
      {children}
    </button>
  );
}

// ── Color input ───────────────────────────────────────────────────────────────

function ColorPicker({ label, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", flexShrink: 0 }}>
        <div style={{ width: 32, height: 32, borderRadius: "var(--radius-xs)", background: value,
          border: "1px solid var(--border-strong)", overflow: "hidden" }}>
          <input type="color" value={value} onChange={e => onChange(e.target.value)}
            style={{ opacity: 0, position: "absolute", inset: 0, width: "100%", height: "100%", cursor: "pointer" }} />
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
          letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-label)", marginBottom: 3 }}>
          {label}
        </div>
        <input value={value} onChange={e => onChange(e.target.value)}
          style={{
            background: "transparent", border: "none", outline: "none",
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "1rem",
            color: "var(--text-secondary)", width: "100%", letterSpacing: "0.05em",
          }} />
      </div>
    </div>
  );
}

// ── Label ─────────────────────────────────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
      letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-label)",
      marginBottom: 10 }}>
      {children}
    </div>
  );
}

// ── vCard builder ─────────────────────────────────────────────────────────────

function buildVCard({ firstName, lastName, phone, email, company, website }) {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${firstName} ${lastName}`.trim(),
    `N:${lastName};${firstName};;;`,
    company  && `ORG:${company}`,
    phone    && `TEL:${phone}`,
    email    && `EMAIL:${email}`,
    website  && `URL:${website}`,
    "END:VCARD",
  ];
  return lines.filter(Boolean).join("\n");
}

// ── Main component ────────────────────────────────────────────────────────────

const DOT_TYPES = [
  { type: "square",     label: "Square"    },
  { type: "rounded",    label: "Rounded"   },
  { type: "dots",       label: "Dots"      },
  { type: "classy",     label: "Classy"    },
  { type: "classy-rounded", label: "Classy Rounded" },
  { type: "irregular",  label: "Irregular" },
];

const CORNER_SQ_TYPES = [
  { type: "square",        label: "Square"    },
  { type: "extra-rounded", label: "Rounded"   },
  { type: "dot",           label: "Circle"    },
  { type: "irregular",     label: "Irregular" },
];

const CORNER_DOT_TYPES = [
  { type: "square",    label: "Square"    },
  { type: "dot",       label: "Dot"       },
  { type: "irregular", label: "Irregular" },
];

export default function QrTool() {
  const { t } = useLang();
  const qrRef      = useRef(null);
  const qrInstance = useRef(null);

  const [mode,        setMode]        = useState("url");
  const [url,         setUrl]         = useState("https://");
  const [vcard,       setVcard]       = useState({ firstName:"", lastName:"", phone:"", email:"", company:"", website:"" });
  const [dotType,     setDotType]     = useState("square");
  const [cSqType,     setCSqType]     = useState("square");
  const [cDotType,    setCDotType]    = useState("square");
  const [fgColor,     setFgColor]     = useState("#f4f7f4");
  const [bgColor,     setBgColor]     = useState("#080a09");

  const getData = useCallback(() => {
    if (mode === "url") return url || "https://";
    return buildVCard(vcard);
  }, [mode, url, vcard]);

  // "irregular" renders as plain squares first, then post-processed into organic shapes
  const resolvedDotType  = dotType  === "irregular" ? "square" : dotType;
  const resolvedCSqType  = cSqType  === "irregular" ? "square" : cSqType;
  const resolvedCDotType = cDotType === "irregular" ? "square" : cDotType;

  const getOptions = useCallback(() => ({
    width: 320, height: 320,
    type: "svg",
    data: getData(),
    dotsOptions:          { color: fgColor, type: resolvedDotType  },
    cornersSquareOptions: { color: fgColor, type: resolvedCSqType  },
    cornersDotOptions:    { color: fgColor, type: resolvedCDotType },
    backgroundOptions:    { color: bgColor },
    qrOptions:            { errorCorrectionLevel: "M" },
  }), [getData, fgColor, bgColor, resolvedDotType, resolvedCSqType, resolvedCDotType]);

  // Initialize QR instance
  useEffect(() => {
    if (!qrRef.current) return;
    qrInstance.current = new QRCodeStyling(getOptions());
    qrInstance.current.append(qrRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update when options change
  useEffect(() => {
    qrInstance.current?.update(getOptions());
  }, [getOptions]);

  // Post-render: give each data dot a unique organic shape when "irregular" is selected
  useEffect(() => {
    if (dotType !== "irregular") return;
    const timer = setTimeout(() => {
      const svg = qrRef.current?.querySelector("svg");
      if (!svg) return;
      const defs = svg.querySelector("defs");
      if (!defs) return;

      const dotClip = defs.querySelector('[id^="clip-path-dot-color"]');
      if (!dotClip) return;

      [...dotClip.querySelectorAll("rect")].forEach(rect => {
        const x = parseFloat(rect.getAttribute("x") || 0);
        const y = parseFloat(rect.getAttribute("y") || 0);
        const w = parseFloat(rect.getAttribute("width") || 15);

        // Three independent deterministic "random" values from pixel position
        const h1 = Math.abs(Math.sin(x * 12.9898  + y * 78.233));
        const h2 = Math.abs(Math.sin(x * 93.9898  + y * 17.733));
        const h3 = Math.abs(Math.sin(x * 37.7946  + y * 59.375));

        const cx = x + w / 2;
        const cy = y + w / 2;

        const scale = 0.68 + h1 * 0.32;   // 0.68 – 1.00  (never overflows cell)
        const rx    = h2 * w * 0.48;       // 0 – 48%  (square to nearly circular)
        const rot   = (h3 - 0.5) * 26;    // ±13°

        const nw = w * scale;
        const nh = w * scale;
        rect.setAttribute("x",         cx - nw / 2);
        rect.setAttribute("y",         cy - nh / 2);
        rect.setAttribute("width",     nw);
        rect.setAttribute("height",    nh);
        rect.setAttribute("rx",        rx);
        rect.setAttribute("transform", `rotate(${rot},${cx},${cy})`);
      });
    }, 80);
    return () => clearTimeout(timer);
  }, [getOptions, dotType]);

  // Post-render: each corner gets a DIFFERENT shape when "irregular" is selected
  //   index 0 (top-left)     → squircle  ring / squircle dot
  //   index 1 (top-right)    → circle    ring / circle    dot
  //   index 2 (bottom-left)  → 4-pt star ring / 4-pt star dot
  useEffect(() => {
    if (cSqType !== "irregular" && cDotType !== "irregular") return;
    const timer = setTimeout(() => {
      const svg = qrRef.current?.querySelector("svg");
      if (!svg) return;
      const defs = svg.querySelector("defs");
      if (!defs) return;

      // ── Corner square (marker border) ──────────────────────────────────────
      if (cSqType === "irregular") {
        [...defs.querySelectorAll('[id^="clip-path-corners-square"]')].forEach((clipEl, i) => {
          const pathEl = clipEl.querySelector("path");
          if (!pathEl) return;
          try {
            pathEl.removeAttribute("transform");
            const { x, y, width: w } = pathEl.getBBox();
            const mod = w / 7;
            const cx = x + w / 2, cy = y + w / 2;
            let d;
            if (i === 0) {
              // squircle ring
              d = `${rrPath(x, y, w, w, mod * 1.8)} ${rrPath(x + mod, y + mod, w - 2 * mod, w - 2 * mod, mod * 1.2)}`;
            } else if (i === 1) {
              // circle ring
              d = `${circlePath(cx, cy, w / 2)} ${circlePath(cx, cy, w / 2 - mod)}`;
            } else {
              // 4-pointed star ring (outer star path - inner star path)
              const oR = w * 0.5, iR = w * 0.28;
              d = `${starPath(cx, cy, oR, iR, 4)} ${starPath(cx, cy, oR - mod, Math.max(iR - mod * 0.65, 2), 4)}`;
            }
            pathEl.setAttribute("d", d);
            pathEl.setAttribute("fill-rule", "evenodd");
          } catch (_) { /* skip if layout not ready */ }
        });
      }

      // ── Corner dot (marker center) ─────────────────────────────────────────
      if (cDotType === "irregular") {
        [...defs.querySelectorAll('[id^="clip-path-corners-dot"]')].forEach((clipEl, i) => {
          const child = clipEl.firstElementChild;
          if (!child) return;
          try {
            child.removeAttribute("transform");
            const { x, y, width: w } = child.getBBox();
            const cx = x + w / 2, cy = y + w / 2;
            const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
            let d;
            if (i === 0) {
              d = rrPath(x, y, w, w, w * 0.28);
            } else if (i === 1) {
              d = circlePath(cx, cy, w / 2);
            } else {
              d = starPath(cx, cy, w * 0.5, w * 0.28, 4);
            }
            pathEl.setAttribute("d", d);
            clipEl.replaceChild(pathEl, child);
          } catch (_) { /* skip */ }
        });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [getOptions, cSqType, cDotType]);

  function download(ext) {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const serializer = new XMLSerializer();
    let svgStr = serializer.serializeToString(svg);
    if (!svgStr.includes("xmlns="))
      svgStr = svgStr.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`);

    if (ext === "svg") {
      const blob = new Blob([svgStr], { type: "image/svg+xml" });
      const url  = URL.createObjectURL(blob);
      const a    = Object.assign(document.createElement("a"), { href: url, download: "qr-code.svg" });
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    // PNG: draw SVG onto a canvas then export
    const blob = new Blob([svgStr], { type: "image/svg+xml" });
    const url  = URL.createObjectURL(blob);
    const img  = new Image();
    img.onload = () => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 320, height: 320 });
      canvas.getContext("2d").drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob(pngBlob => {
        const pngUrl = URL.createObjectURL(pngBlob);
        const a = Object.assign(document.createElement("a"), { href: pngUrl, download: "qr-code.png" });
        a.click();
        URL.revokeObjectURL(pngUrl);
      }, "image/png");
    };
    img.src = url;
  }

  const inputStyle = {
    width: "100%", background: "var(--bg-elevated)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
    fontSize: "1rem", padding: "9px 12px", outline: "none",
    fontFamily: "'Inter', sans-serif", transition: "border-color 0.12s",
  };

  return (
    <div style={{ display: "flex", gap: 28, alignItems: "flex-start" }}>

      {/* ── Left: config ── */}
      <div style={{ width: 380, flexShrink: 0, display: "flex", flexDirection: "column", gap: 22 }}>

        {/* Mode switcher */}
        <div className="card" style={{ padding: "18px 20px" }}>
          <SectionLabel>{t("qr_type")}</SectionLabel>
          <div style={{ display: "flex", gap: 6 }}>
            {[["url", t("qr_url")], ["vcard", t("qr_vcard")]].map(([val, label]) => (
              <button key={val} onClick={() => setMode(val)}
                className={mode === val ? "btn btn-primary" : "btn btn-ghost"}
                style={{ flex: 1 }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content inputs */}
        <div className="card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <SectionLabel>{t("qr_content")}</SectionLabel>

          {mode === "url" ? (
            <div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>
                {t("qr_url_label")}
              </div>
              <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                [["firstName", t("qr_first_name"), "Jane"], ["lastName", t("qr_last_name"), "Doe"]],
                [["phone",     t("qr_phone"),      "+1 555 000 0000"], ["email", t("qr_email"), "jane@example.com"]],
                [["company",   t("qr_company"),    "Acme Inc."],       ["website", t("qr_website"), "https://"]],
              ].map((row, ri) => (
                <div key={ri} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {row.map(([field, label, placeholder]) => (
                    <div key={field}>
                      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
                        color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 5 }}>
                        {label}
                      </div>
                      <input value={vcard[field]} placeholder={placeholder}
                        onChange={e => setVcard(v => ({ ...v, [field]: e.target.value }))}
                        style={{ ...inputStyle, fontSize: "0.95rem", padding: "7px 10px" }}
                        onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
                        onBlur={e => e.target.style.borderColor = "var(--border)"} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Appearance */}
        <div className="card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 18 }}>
          <SectionLabel>{t("qr_appearance")}</SectionLabel>

          {/* Dot style */}
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
              color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
              {t("qr_dots")}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {DOT_TYPES.map(({ type, label }) => (
                <StyleBtn key={type} active={dotType === type} onClick={() => setDotType(type)} title={label}>
                  <DotIcon type={type} color={dotType === type ? "var(--green)" : "var(--text-secondary)"} />
                </StyleBtn>
              ))}
            </div>
          </div>

          {/* Corner square (marker border) */}
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
              color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
              {t("qr_marker_border")}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {CORNER_SQ_TYPES.map(({ type, label }) => (
                <StyleBtn key={type} active={cSqType === type} onClick={() => setCSqType(type)} title={label}>
                  <CornerSquareIcon type={type} color={cSqType === type ? "var(--green)" : "var(--text-secondary)"} />
                </StyleBtn>
              ))}
            </div>
          </div>

          {/* Corner dot (marker center) */}
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
              color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
              {t("qr_marker_center")}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {CORNER_DOT_TYPES.map(({ type, label }) => (
                <StyleBtn key={type} active={cDotType === type} onClick={() => setCDotType(type)} title={label}>
                  <CornerDotIcon type={type} color={cDotType === type ? "var(--green)" : "var(--text-secondary)"} />
                </StyleBtn>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 6, borderTop: "1px solid var(--border)" }}>
            <ColorPicker label={t("qr_fg_color")} value={fgColor} onChange={setFgColor} />
            <ColorPicker label={t("qr_bg_color")} value={bgColor} onChange={setBgColor} />
          </div>
        </div>
      </div>

      {/* ── Right: preview ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, paddingTop: 8 }}>
        <div style={{
          background: bgColor, borderRadius: "var(--radius)", padding: 24,
          border: "1px solid var(--border-strong)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
          display: "inline-flex",
        }}>
          <div ref={qrRef} />
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={() => download("png")} style={{ gap: 7 }}>
            <Download size={13} /> {t("qr_dl_png")}
          </button>
          <button className="btn btn-ghost" onClick={() => download("svg")} style={{ gap: 7 }}>
            <Download size={13} /> {t("qr_dl_svg")}
          </button>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "0.85rem",
            letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)" }}>
            {mode === "url" ? t("qr_mode_url") : t("qr_mode_vcard")}
          </div>
        </div>
      </div>
    </div>
  );
}
