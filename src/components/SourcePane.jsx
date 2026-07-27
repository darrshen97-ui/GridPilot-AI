import { useRef, useEffect } from "react";
import { FileText, X } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function SourcePane({ doc, activeIndex, onClose }) {
  const { T, radius } = useTheme();
  const hitRef = useRef(null);
  useEffect(() => {
    if (hitRef.current) hitRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [doc, activeIndex]);
  if (!doc) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        height: "100%", color: T.faint, gap: 10, padding: 24, textAlign: "center" }}>
        <FileText size={28} strokeWidth={1.5} />
        <div style={{ fontSize: 13.5, fontWeight: 600, color: T.sub }}>Source viewer</div>
        <div style={{ fontSize: 12.5, maxWidth: 240, lineHeight: 1.5 }}>Run a search, then open a citation to trace the answer back to the exact passage it came from.</div>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 16px", borderBottom: `1px solid ${T.line}`, background: T.panelAlt }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: T.mono, fontSize: 11.5, color: T.brand, fontWeight: 700 }}>{doc.sourceId}</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.title}</div>
          {doc.entityScope && (
            <div style={{ fontSize: 10.5, color: T.faint, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.entityScope}</div>
          )}
        </div>
        <button className="gp-btn gp-focus gp-hover" onClick={onClose} aria-label="Close source viewer"
          style={{ background: T.panelSunken, color: T.sub, width: 26, height: 26, borderRadius: radius.pill, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="gp-scroll" style={{ overflowY: "auto", padding: 14, flex: 1 }}>
        {doc.passages.map((p, i) => {
          const hit = i === activeIndex;
          return (
            <div key={i} ref={hit ? hitRef : null} className={hit ? "gp-passage-hit" : ""}
              style={{
                border: `1px solid ${hit ? T.brand + "55" : "transparent"}`,
                background: hit ? T.panelAlt : "transparent",
                padding: "12px 14px", marginBottom: 10, borderRadius: radius.md,
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.faint }}>{p.ref}</span>
                {hit && <span style={{ fontSize: 10, fontWeight: 700, color: T.brand, textTransform: "uppercase", letterSpacing: .5 }}>· cited</span>}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 4 }}>{p.title}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.6, color: T.ink }}>{p.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
