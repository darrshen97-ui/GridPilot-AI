import { Search, ArrowRight } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { LIMITS } from "../lib/validate.js";

export default function SearchBar({ query, setQuery, onRun, roleColor, big }) {
  const { T, radius } = useTheme();
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.pill,
      padding: big ? "6px 6px 6px 20px" : "4px 4px 4px 14px",
      boxShadow: T.shadowSm,
    }}>
      <Search size={big ? 19 : 16} color={T.faint} style={{ flexShrink: 0 }} aria-hidden="true" />
      <input className="gp-focus" value={query} type="search" aria-label="Ask a technical question"
        maxLength={LIMITS.query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onRun()}
        placeholder="Ask a technical question..."
        style={{
          flex: 1, minWidth: 0, fontFamily: T.sans, fontSize: big ? 17 : 14.5,
          padding: big ? "10px 0" : "8px 0", border: "none", outline: "none",
          color: T.ink, background: "transparent",
        }} />
      <button className="gp-btn gp-focus" onClick={onRun}
        style={{
          background: roleColor, color: "#fff", fontWeight: 600, fontSize: big ? 14.5 : 13,
          padding: big ? "12px 20px" : "9px 16px", borderRadius: radius.pill,
          display: "flex", alignItems: "center", gap: 6, flexShrink: 0,
        }}>
        Ask <ArrowRight size={big ? 15 : 13} />
      </button>
    </div>
  );
}
