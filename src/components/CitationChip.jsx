import { FileText, ChevronRight } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function CitationChip({ doc, passage, onOpen }) {
  const { T, radius } = useTheme();
  return (
    <button className="gp-btn gp-focus gp-hover" onClick={onOpen} title="Open source to this passage"
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, background: T.panelAlt,
        border: `1px solid ${T.line}`, borderRadius: radius.pill, padding: "5px 11px 5px 9px",
        fontFamily: T.mono, fontSize: 12, color: T.brand, fontWeight: 600,
      }}>
      <FileText size={12} />
      {doc.sourceId} <span style={{ color: T.faint }}>·</span>
      <span style={{ color: T.sub, fontWeight: 500 }}>{passage.ref}</span>
      <ChevronRight size={12} color={T.faint} />
    </button>
  );
}
