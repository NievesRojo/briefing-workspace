import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-surface)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    }}>
      <div style={{ width: "100%", maxWidth: 380 }}>

        {/* Wordmark */}
        <div style={{ marginBottom: 40, textAlign: "center" }}>
          <div style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 11, letterSpacing: "0.2em",
            textTransform: "uppercase", color: "var(--green)",
            marginBottom: 10,
          }}>
            Briefing workspace
          </div>
          <div style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "2.4rem", fontWeight: 700, fontStyle: "italic",
            lineHeight: 1.1, color: "var(--text-primary)",
          }}>
            Creative Board
          </div>
          <div style={{
            marginTop: 8,
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 11, color: "var(--text-muted)",
            letterSpacing: "0.1em",
          }}>
            Sign in to continue
          </div>
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-strong)",
            borderRadius: "var(--radius)",
            padding: "32px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {/* Email */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.8rem", letterSpacing: "0.12em",
              textTransform: "uppercase", color: "var(--text-label)",
            }}>
              Email
            </label>
            <input
              type="email"
              autoFocus
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@cynch.me"
              required
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text-primary)",
                fontSize: "1rem", padding: "10px 14px",
                outline: "none", width: "100%",
                fontFamily: "'Inter', sans-serif",
                transition: "border-color 0.12s",
                boxSizing: "border-box",
              }}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </div>

          {/* Password */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.8rem", letterSpacing: "0.12em",
              textTransform: "uppercase", color: "var(--text-label)",
            }}>
              Password
            </label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text-primary)",
                fontSize: "1rem", padding: "10px 14px",
                outline: "none", width: "100%",
                fontFamily: "'Inter', sans-serif",
                transition: "border-color 0.12s",
                boxSizing: "border-box",
              }}
              onFocus={e => e.target.style.borderColor = "var(--border-strong)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12, color: "var(--red)",
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: "var(--radius-sm)",
              padding: "8px 12px",
            }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !email || !password}
            className="btn btn-primary"
            style={{
              width: "100%", justifyContent: "center",
              padding: "11px 0", fontSize: "0.9rem",
              marginTop: 4,
              opacity: loading || !email || !password ? 0.5 : 1,
            }}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div style={{
          marginTop: 20, textAlign: "center",
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 10, color: "var(--text-muted)",
          letterSpacing: "0.08em",
        }}>
          No account? Contact your admin.
        </div>
      </div>
    </div>
  );
}
