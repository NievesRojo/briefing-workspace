import { useState, useEffect } from "react";
import { Check, Save, KeyRound, User, Palette, Eye, EyeOff } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useLang } from "../i18n/LangContext";

const COLOR_OPTIONS = [
  "#ff5959","#ee6408","#c08b06","#45a507",
  "#15a089","#269aec","#8a8af0","#c26ff3",
  "#f553ac","#9b8e8e","#8195a8","#968e9b",
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: 28, height: 28, borderRadius: "var(--radius-sm)", background: "var(--bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--green)" }}>
          <Icon size={14} />
        </div>
        <span className="label" style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.1em" }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div className="label" style={{ fontSize: 9 }}>{label}</div>
      {children}
    </div>
  );
}

function Input({ value, onChange, type = "text", placeholder, right }) {
  return (
    <div style={{ position: "relative" }}>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          width: "100%",
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: right ? "9px 36px 9px 12px" : "9px 12px",
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 12,
          color: "var(--text-primary)",
          outline: "none",
          transition: "border-color 0.12s",
          boxSizing: "border-box",
        }}
        onFocus={e  => e.target.style.borderColor = "var(--border-strong)"}
        onBlur={e   => e.target.style.borderColor = "var(--border)"}
      />
      {right && (
        <div style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", cursor: "pointer" }}>
          {right}
        </div>
      )}
    </div>
  );
}

export default function Profile() {
  const { user, updateUser, changePassword } = useApp();
  const { lang } = useLang();

  // Name
  const [name,        setName]        = useState("");
  const [nameSaving,  setNameSaving]  = useState(false);
  const [nameSaved,   setNameSaved]   = useState(false);
  const [nameError,   setNameError]   = useState("");

  // Color
  const [color,        setColor]       = useState("");
  const [colorSaving,  setColorSaving] = useState(false);
  const [colorSaved,   setColorSaved]  = useState(false);

  // Password
  const [currentPw,  setCurrentPw]  = useState("");
  const [newPw,      setNewPw]      = useState("");
  const [confirmPw,  setConfirmPw]  = useState("");
  const [showCur,    setShowCur]    = useState(false);
  const [showNew,    setShowNew]    = useState(false);
  const [showConf,   setShowConf]   = useState(false);
  const [pwSaving,   setPwSaving]   = useState(false);
  const [pwSaved,    setPwSaved]    = useState(false);
  const [pwError,    setPwError]    = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setColor(user.color);
    }
  }, [user]);

  // ── Name save ───────────────────────────────────────────
  async function handleNameSave() {
    if (!name.trim()) { setNameError(lang === "es" ? "El nombre no puede estar vacío." : "Name cannot be empty."); return; }
    setNameError(""); setNameSaving(true);
    try {
      await updateUser({ name: name.trim() });
      setNameSaved(true);
      setTimeout(() => setNameSaved(false), 2500);
    } catch { setNameError(lang === "es" ? "Error al guardar." : "Failed to save."); }
    finally   { setNameSaving(false); }
  }

  // ── Color save ──────────────────────────────────────────
  async function handleColorSelect(c) {
    setColor(c); setColorSaving(true);
    try {
      await updateUser({ color: c });
      setColorSaved(true);
      setTimeout(() => setColorSaved(false), 2000);
    } finally { setColorSaving(false); }
  }

  // ── Password save ────────────────────────────────────────
  async function handlePasswordSave() {
    setPwError("");
    if (newPw !== confirmPw) {
      setPwError(lang === "es" ? "Las contraseñas no coinciden." : "Passwords do not match.");
      return;
    }
    if (newPw.length < 6) {
      setPwError(lang === "es" ? "Mínimo 6 caracteres." : "Minimum 6 characters.");
      return;
    }
    setPwSaving(true);
    try {
      await changePassword(currentPw, newPw);
      setPwSaved(true);
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
      setTimeout(() => setPwSaved(false), 2500);
    } catch (e) { setPwError(e.message); }
    finally     { setPwSaving(false); }
  }

  if (!user) return null;

  const previewInitials = getInitials(name || user.name);
  const texts = {
    profile:      lang === "es" ? "PERFIL"             : "PROFILE",
    yourProfile:  lang === "es" ? "Tu perfil"          : "Your profile",
    nameSection:  lang === "es" ? "NOMBRE"             : "NAME",
    nameLabel:    lang === "es" ? "Nombre completo"    : "Full name",
    save:         lang === "es" ? "Guardar"            : "Save",
    saved:        lang === "es" ? "Guardado"           : "Saved",
    colorSection: lang === "es" ? "COLOR DE ICONO"     : "ICON COLOR",
    colorLabel:   lang === "es" ? "Selecciona un color": "Choose a color",
    colorSavedTxt:lang === "es" ? "Color guardado"     : "Color saved",
    pwSection:    lang === "es" ? "CONTRASEÑA"         : "PASSWORD",
    currentPwLbl: lang === "es" ? "Contraseña actual"  : "Current password",
    newPwLbl:     lang === "es" ? "Nueva contraseña"   : "New password",
    confirmPwLbl: lang === "es" ? "Confirmar nueva contraseña" : "Confirm new password",
    updatePw:     lang === "es" ? "Actualizar contraseña" : "Update password",
    pwUpdated:    lang === "es" ? "Contraseña actualizada" : "Password updated",
  };

  return (
    <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Page header */}
      <div style={{ paddingBottom: 22, borderBottom: "1px solid var(--border)" }}>
        <div className="label" style={{ marginBottom: 6 }}>{texts.profile}</div>
        <div className="heading-serif" style={{ fontSize: 34, lineHeight: 1 }}>{texts.yourProfile}</div>
      </div>

      {/* Avatar preview */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%",
          background: color + "22", color, border: `2px solid ${color}55`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'IBM Plex Mono', monospace", fontSize: 20, fontWeight: 500,
          transition: "all 0.2s",
        }}>
          {previewInitials}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>{name || user.name}</div>
          <div className="label" style={{ fontSize: 9, marginTop: 3 }}>{user.role} — {user.email}</div>
        </div>
      </div>

      {/* ── Name ── */}
      <Section icon={User} title={texts.nameSection}>
        <Field label={texts.nameLabel}>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
        </Field>
        {nameError && <div style={{ fontSize: 11, color: "var(--red)", fontFamily: "'IBM Plex Mono', monospace" }}>{nameError}</div>}
        <button
          className="btn btn-primary"
          style={{ alignSelf: "flex-start", gap: 7 }}
          onClick={handleNameSave}
          disabled={nameSaving}
        >
          {nameSaved ? <><Check size={12} />{texts.saved}</> : <><Save size={12} />{texts.save}</>}
        </button>
      </Section>

      {/* ── Color ── */}
      <Section icon={Palette} title={texts.colorSection}>
        <Field label={texts.colorLabel}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {COLOR_OPTIONS.map(c => (
              <button
                key={c}
                onClick={() => handleColorSelect(c)}
                style={{
                  width: 32, height: 32,
                  borderRadius: "50%",
                  background: c,
                  border: color === c ? `3px solid var(--text-primary)` : "2px solid transparent",
                  cursor: "pointer",
                  outline: color === c ? `2px solid ${c}` : "none",
                  outlineOffset: 2,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.12s",
                  flexShrink: 0,
                }}
                title={c}
              >
                {color === c && <Check size={14} color="#fff" strokeWidth={3} />}
              </button>
            ))}
          </div>
        </Field>
        {colorSaved && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--green)", fontFamily: "'IBM Plex Mono', monospace" }}>
            <Check size={11} />{texts.colorSavedTxt}
          </div>
        )}
      </Section>

      {/* ── Password ── */}
      <Section icon={KeyRound} title={texts.pwSection}>
        <Field label={texts.currentPwLbl}>
          <Input
            type={showCur ? "text" : "password"}
            value={currentPw}
            onChange={e => setCurrentPw(e.target.value)}
            right={<span onClick={() => setShowCur(v => !v)}>{showCur ? <EyeOff size={13}/> : <Eye size={13}/>}</span>}
          />
        </Field>
        <Field label={texts.newPwLbl}>
          <Input
            type={showNew ? "text" : "password"}
            value={newPw}
            onChange={e => setNewPw(e.target.value)}
            right={<span onClick={() => setShowNew(v => !v)}>{showNew ? <EyeOff size={13}/> : <Eye size={13}/>}</span>}
          />
        </Field>
        <Field label={texts.confirmPwLbl}>
          <Input
            type={showConf ? "text" : "password"}
            value={confirmPw}
            onChange={e => setConfirmPw(e.target.value)}
            right={<span onClick={() => setShowConf(v => !v)}>{showConf ? <EyeOff size={13}/> : <Eye size={13}/>}</span>}
          />
        </Field>
        {pwError && <div style={{ fontSize: 11, color: "var(--red)", fontFamily: "'IBM Plex Mono', monospace" }}>{pwError}</div>}
        <button
          className="btn btn-primary"
          style={{ alignSelf: "flex-start", gap: 7 }}
          onClick={handlePasswordSave}
          disabled={pwSaving || !currentPw || !newPw || !confirmPw}
        >
          {pwSaved ? <><Check size={12} />{texts.pwUpdated}</> : <><KeyRound size={12} />{texts.updatePw}</>}
        </button>
      </Section>

    </div>
  );
}
