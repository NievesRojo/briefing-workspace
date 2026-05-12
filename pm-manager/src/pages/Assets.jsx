import { useRef, useState } from "react";
import { Upload, Search, FolderOpen, FileText, Film, Image, Archive, File, Trash2 } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { useApp } from "../context/AppContext";

const TYPE_CFG = {
  PDF:   { icon: FileText, color: "var(--red)"    },
  Image: { icon: Image,    color: "var(--blue)"   },
  Video: { icon: Film,     color: "var(--purple)" },
  PSD:   { icon: Image,    color: "var(--gold)"   },
  ZIP:   { icon: Archive,  color: "var(--orange)" },
};

function FileIcon({ type }) {
  const cfg  = TYPE_CFG[type] || { icon: File, color: "var(--text-muted)" };
  const Icon = cfg.icon;
  return (
    <div style={{
      width: 38, height: 38, borderRadius: "var(--radius-sm)",
      background: cfg.color + "12", border: `1px solid ${cfg.color}20`,
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      <Icon size={17} style={{ color: cfg.color }} />
    </div>
  );
}

export default function Assets() {
  const { t }                       = useLang();
  const { assets, uploadAsset, deleteAsset, user, teamMembers } = useApp();
  const fileInputRef                = useRef(null);
  const [search,       setSearch]   = useState("");
  const [filterType,   setFilterType]   = useState("All");
  const [uploading,    setUploading] = useState(false);

  const allTypes = [...new Set((assets || []).map(a => a.type))].sort();

  const filtered = (assets || []).filter(a => {
    if (filterType !== "All" && a.type !== filterType) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const thisWeekCount = (assets || []).filter(a => {
    const d = new Date(a.uploadedAt + "T00:00:00");
    return (new Date() - d) / 86400000 <= 7;
  }).length;

  async function handleFiles(files) {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadAsset(file, user?.id);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function onDrop(e) {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 22 }}
      onDragOver={e => e.preventDefault()}
      onDrop={onDrop}
    >
      {/* Toolbar */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
        <div className="topbar-search" style={{ marginLeft: 0, minWidth: 200 }}>
          <Search size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("assets_search")} />
        </div>

        <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {["All", ...allTypes].map(tp => (
            <button key={tp} className="btn btn-ghost"
              style={filterType === tp ? { background: "var(--bg-elevated)", color: "var(--text-primary)", borderColor: "var(--border-strong)" } : {}}
              onClick={() => setFilterType(tp)}>
              {tp.toUpperCase()}
            </button>
          ))}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          style={{ display: "none" }}
          onChange={e => handleFiles(e.target.files)}
        />
        <button
          className="btn btn-gold"
          style={{ marginLeft: "auto", opacity: uploading ? 0.6 : 1 }}
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={12} /> {uploading ? "…" : t("assets_upload")}
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 24 }}>
        {[
          { labelKey: "assets_total",     value: (assets || []).length },
          { labelKey: "assets_this_week", value: thisWeekCount },
          { labelKey: "assets_showing",   value: filtered.length },
        ].map(({ labelKey, value }) => (
          <div key={labelKey} style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 24, fontWeight: 400, color: "var(--gold)", letterSpacing: "-0.02em" }}>{value}</span>
            <span className="label" style={{ fontSize: 9 }}>{t(labelKey)}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {filtered.map(asset => {
          const uploader = teamMembers?.find(m => m.id === asset.uploaderId);
          return (
            <div key={asset.id} className="card-sm"
              style={{ display: "flex", gap: 12, transition: "all 0.12s", position: "relative" }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-card-hover)"; e.currentTarget.style.borderColor = "var(--border-strong)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.borderColor = ""; }}
            >
              <FileIcon type={asset.type} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 4 }}>
                  {asset.name}
                </div>
                <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                  <span className="chip">{asset.type}</span>
                  <span className="chip">{asset.size}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {uploader && (
                    <>
                      <div className="avatar avatar-sm"
                        style={{ background: uploader.color + "18", color: uploader.color, border: `1px solid ${uploader.color}30` }}>
                        {uploader.avatar}
                      </div>
                      <span className="label" style={{ fontSize: 9, flex: 1 }}>{uploader.name.split(" ")[0].toUpperCase()}</span>
                    </>
                  )}
                  <span className="label" style={{ fontSize: 9, marginLeft: uploader ? 0 : "auto" }}>
                    {new Date(asset.uploadedAt + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
                  </span>
                  <button
                    onClick={() => deleteAsset(asset.id)}
                    style={{
                      background: "none", border: "none", cursor: "pointer", padding: 2,
                      color: "var(--text-muted)", display: "flex", alignItems: "center",
                      borderRadius: "var(--radius-xs)", transition: "color 0.12s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = "var(--red)"}
                    onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                    title="Delete"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="empty-state" style={{ gridColumn: "1/-1" }}>
            <FolderOpen size={32} />
            <span>{assets?.length === 0 ? t("assets_drop_hint") : t("assets_no_assets")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
