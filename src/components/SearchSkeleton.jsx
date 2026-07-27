import { Loader2 } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function SearchSkeleton({ compact }) {
  const { T, radius } = useTheme();
  const bar = (w) => (
    <div style={{ height: 12, width: w, borderRadius: 6, background: T.panelSunken }} />
  );
  return (
    <div role="status" aria-live="polite" style={{
      border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel,
      padding: compact ? "18px" : "20px", boxShadow: T.shadowSm,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: T.brand }}>
        <Loader2 size={15} className="gp-spin" />
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>Searching the workspace…</span>
      </div>
      <div className="gp-shimmer" style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {bar("94%")}{bar("88%")}{bar("62%")}
      </div>
    </div>
  );
}
