import { useMemo, useState } from "react";
import { ArrowLeft, FileText, Plus, Search as SearchIcon, Layers } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { visibleDocs } from "../data/seedDocs.js";

function DocCard({ doc, onOpen }) {
  const { T, radius } = useTheme();
  return (
    <button className="gp-btn gp-focus gp-hover gp-card" onClick={onOpen}
      style={{
        textAlign: "left", background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.lg,
        padding: 18, boxShadow: T.shadowSm, display: "flex", flexDirection: "column", gap: 10, height: "100%",
      }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{
          fontSize: 10.5, fontWeight: 700, color: T.brand, background: T.brand + "1A",
          borderRadius: radius.pill, padding: "3px 9px", textTransform: "uppercase", letterSpacing: .5,
        }}>{doc.category}</span>
        <span style={{ fontSize: 11, color: T.faint, fontFamily: T.mono }}>{doc.passages.length} sections</span>
      </div>
      <div>
        <div style={{ fontFamily: T.mono, fontSize: 11.5, color: T.sub, fontWeight: 600, marginBottom: 3 }}>{doc.sourceId}</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: T.ink, lineHeight: 1.3 }}>{doc.title}</div>
      </div>
      {doc.summary && (
        <p style={{ margin: 0, fontSize: 12.5, color: T.sub, lineHeight: 1.5, flex: 1 }}>{doc.summary}</p>
      )}
      {doc.entityScope && (
        <div style={{ fontSize: 11, color: T.faint, borderTop: `1px solid ${T.lineSoft}`, paddingTop: 9 }}>{doc.entityScope}</div>
      )}
    </button>
  );
}

function DocReader({ doc, onBack }) {
  const { T, radius } = useTheme();
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <button className="gp-btn gp-focus gp-hover" onClick={onBack}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start",
          fontSize: 13, fontWeight: 600, color: T.brand, padding: "6px 10px 6px 6px", borderRadius: radius.sm, marginBottom: 12,
        }}>
        <ArrowLeft size={15} /> Library
      </button>

      <div className="gp-card gp-scroll" style={{
        flex: 1, minHeight: 0, overflowY: "auto", background: T.panel, border: `1px solid ${T.line}`,
        borderRadius: radius.lg, boxShadow: T.shadowSm,
      }}>
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.line}`, background: T.panelAlt, position: "sticky", top: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{
              fontSize: 10.5, fontWeight: 700, color: T.brand, background: T.brand + "1A",
              borderRadius: radius.pill, padding: "3px 9px", textTransform: "uppercase", letterSpacing: .5,
            }}>{doc.category}</span>
            <span style={{ fontFamily: T.mono, fontSize: 12, color: T.sub, fontWeight: 600 }}>{doc.sourceId}</span>
          </div>
          <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 700, letterSpacing: -.3, color: T.ink }}>{doc.title}</h2>
          {doc.summary && <p style={{ margin: "0 0 8px", fontSize: 13.5, color: T.sub, lineHeight: 1.55, maxWidth: 640 }}>{doc.summary}</p>}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11.5, color: T.faint }}>
            {doc.entityScope && <span>Scope: {doc.entityScope}</span>}
            {doc.effectiveDate && <span>{doc.effectiveDate}</span>}
          </div>
        </div>

        <div style={{ padding: "18px 24px 28px" }}>
          {doc.passages.map((p, i) => (
            <div key={i} style={{
              padding: "14px 16px", marginBottom: 12, borderRadius: radius.md,
              border: `1px solid ${T.lineSoft}`, background: T.panelAlt,
            }}>
              <div style={{ fontFamily: T.mono, fontSize: 11, color: T.faint, marginBottom: 5 }}>{p.ref}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.ink2, marginBottom: 5 }}>{p.title}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.65, color: T.ink }}>{p.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Library({ role, docs, onAddSource }) {
  const { T, radius } = useTheme();
  const [activeId, setActiveId] = useState(null);
  const [filter, setFilter] = useState("");

  const visible = useMemo(() => visibleDocs(docs, role), [docs, role]);
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return visible;
    return visible.filter((d) =>
      d.title.toLowerCase().includes(q) || d.sourceId.toLowerCase().includes(q) || d.category.toLowerCase().includes(q));
  }, [visible, filter]);

  const active = activeId ? docs.find((d) => d.id === activeId) : null;

  if (active) {
    return <DocReader doc={active} onBack={() => setActiveId(null)} />;
  }

  return (
    <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 360 }}>
          <SearchIcon size={14} color={T.faint} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input className="gp-input gp-focus" value={filter} onChange={(e) => setFilter(e.target.value)}
            type="search" aria-label="Filter documents" maxLength={120}
            placeholder="Filter by title, ID, or category..."
            style={{
              width: "100%", fontFamily: T.sans, fontSize: 13.5, padding: "9px 12px 9px 32px",
              border: `1px solid ${T.line}`, borderRadius: radius.pill, color: T.ink, background: T.panel,
            }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: T.faint }}>
          <Layers size={13} /> {filtered.length} of {visible.length} documents visible to your role
        </div>
        <div style={{ flex: 1 }} />
        <button className="gp-btn gp-focus" onClick={onAddSource}
          style={{
            display: "inline-flex", alignItems: "center", gap: 7, background: T.brand, color: "#fff",
            fontWeight: 600, fontSize: 13, padding: "9px 14px", borderRadius: radius.pill,
          }}>
          <Plus size={14} /> Add source
        </button>
      </div>

      {filtered.length === 0 ? (
        <div style={{ border: `1px dashed ${T.line}`, borderRadius: radius.lg, padding: 40, textAlign: "center", color: T.faint }}>
          <FileText size={26} style={{ marginBottom: 10 }} />
          <div style={{ fontSize: 13.5 }}>No documents match "{filter}" for this role.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {filtered.map((doc) => (
            <DocCard key={doc.id} doc={doc} onOpen={() => setActiveId(doc.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
