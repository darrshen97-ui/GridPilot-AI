import { AlertTriangle } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function DeclineCard({ result }) {
  const { T, radius } = useTheme();
  return (
    <div className="gp-card" style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, padding: 18, background: T.panel, boxShadow: T.shadowSm }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8 }}>
        <div style={{ width: 26, height: 26, borderRadius: radius.pill, background: T.redBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <AlertTriangle size={14} color={T.red} />
        </div>
        <span style={{ fontWeight: 700, color: T.ink, fontSize: 14.5 }}>No source covers this</span>
      </div>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: T.ink2 }}>
        I could not find a document in this workspace that answers <strong>“{result.query}”</strong> well enough to cite.
        Rather than guess, GridPilot declines. Try rephrasing with equipment names, standard numbers, or procedure terms, or ask an admin to add the source document.
      </p>
      <div style={{ marginTop: 10, fontSize: 12, color: T.faint }}>
        Logged to the admin dashboard as an unanswered query.
      </div>
    </div>
  );
}
