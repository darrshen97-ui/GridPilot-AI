import { useState } from "react";
import { Upload, CheckCircle2, Plus } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";

export default function UploadView({ role, onAdd }) {
  const { T, radius } = useTheme();
  const [title, setTitle] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [roles, setRoles] = useState([role]);
  const [ref, setRef] = useState("");
  const [text, setText] = useState("");
  const [flash, setFlash] = useState(null);
  const toggle = (r) => setRoles((rs) => rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]);
  const ready = title.trim() && sourceId.trim() && text.trim() && roles.length;
  const submit = () => {
    if (!ready) return;
    const doc = {
      id: "up-" + Date.now(), sourceId: sourceId.trim(), title: title.trim(),
      category: "Uploaded", roles,
      passages: [{ ref: ref.trim() || "p.1", title: title.trim(), text: text.trim() }],
    };
    onAdd(doc);
    setFlash(doc.sourceId);
    setTitle(""); setSourceId(""); setRef(""); setText(""); setRoles([role]);
    setTimeout(() => setFlash(null), 4000);
  };
  const field = (label, node) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: T.ink2, marginBottom: 7 }}>{label}</label>
      {node}
    </div>
  );
  const inputStyle = {
    width: "100%", fontFamily: T.sans, fontSize: 14, padding: "11px 13px",
    border: `1px solid ${T.line}`, borderRadius: radius.md, color: T.ink, background: T.panel,
  };
  return (
    <div className="gp-card" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
        <div style={{ width: 30, height: 30, borderRadius: radius.pill, background: T.brand + "1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Upload size={15} color={T.brand} />
        </div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: -.2, color: T.ink }}>Add a source document</h2>
      </div>
      <p style={{ margin: "6px 0 20px", fontSize: 13.5, color: T.sub, lineHeight: 1.55 }}>
        Simulated ingestion. The document is added to the in-memory index and becomes searchable immediately, no re-indexing wait.
      </p>
      {flash && (
        <div style={{ display: "flex", alignItems: "center", gap: 9, background: T.greenBg, border: `1px solid ${T.green}55`,
          borderRadius: radius.md, padding: "12px 14px", marginBottom: 16, color: T.green, fontSize: 13.5, fontWeight: 600 }}>
          <CheckCircle2 size={16} /> {flash} indexed and searchable now.
        </div>
      )}
      <div style={{ background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.lg, padding: 20, boxShadow: T.shadowSm }}>
        {field("Document title", <input className="gp-input gp-focus" style={inputStyle} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Capacitor Bank Commissioning Procedure" />)}
        {field("Source ID", <input className="gp-input gp-focus" style={{ ...inputStyle, fontFamily: T.mono }} value={sourceId} onChange={(e) => setSourceId(e.target.value)} placeholder="e.g. OP-CAP-09" />)}
        {field("Passage reference (optional)", <input className="gp-input gp-focus" style={{ ...inputStyle, fontFamily: T.mono }} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. Section 3, p.2" />)}
        {field("Visible to roles", (
          <div style={{ display: "flex", gap: 8 }}>
            {Object.entries(ROLES).map(([k, r]) => {
              const on = roles.includes(k);
              return (
                <button key={k} className="gp-btn gp-focus" onClick={() => toggle(k)}
                  style={{ flex: 1, padding: "10px 8px", borderRadius: radius.md, fontSize: 13, fontWeight: 600,
                    border: `1px solid ${on ? r.color : T.line}`, background: on ? r.color : T.panel, color: on ? "#fff" : T.sub,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <r.Icon size={14} /> {r.short}
                </button>
              );
            })}
          </div>
        ))}
        {field("Passage text", <textarea className="gp-input gp-focus" style={{ ...inputStyle, minHeight: 120, resize: "vertical", lineHeight: 1.55 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the source passage the assistant should be able to cite..." />)}
        <button className="gp-btn gp-focus" onClick={submit} disabled={!ready}
          style={{ width: "100%", padding: "13px", borderRadius: radius.md, fontSize: 14.5, fontWeight: 700,
            background: ready ? T.brand : T.panelSunken, color: ready ? "#fff" : T.faint,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: ready ? "pointer" : "default" }}>
          <Plus size={16} /> Add to index
        </button>
      </div>
    </div>
  );
}
