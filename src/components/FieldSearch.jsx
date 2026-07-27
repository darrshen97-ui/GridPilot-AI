import { useState, useEffect } from "react";
import { HardHat } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { EXAMPLES } from "../data/examples.js";
import SearchBar from "./SearchBar.jsx";
import AnswerCard from "./AnswerCard.jsx";
import SourcePane from "./SourcePane.jsx";
import SearchSkeleton from "./SearchSkeleton.jsx";

export default function FieldSearch({ role, query, setQuery, onRun, result, loading, feedback, onVote }) {
  const { T, radius } = useTheme();
  const roleColor = ROLES[role].color;
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { setExpanded(false); }, [result]);
  const m = result && !result.declined ? result.match : null;
  return (
    <div className="gp-scroll" style={{ maxWidth: 620, margin: "0 auto", height: "100%", overflowY: "auto" }}>
      <div style={{ background: roleColor, color: "#fff", borderRadius: radius.lg, padding: "14px 18px", marginBottom: 16,
        display: "flex", alignItems: "center", gap: 10 }}>
        <HardHat size={20} />
        <div style={{ fontSize: 14, fontWeight: 600 }}>Field mode: large text, one column, tap to open source.</div>
      </div>
      <SearchBar query={query} setQuery={setQuery} onRun={onRun} roleColor={roleColor} big />
      {!result && !loading && (
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          {EXAMPLES.slice(0, 3).map((ex) => (
            <button key={ex} className="gp-btn gp-focus gp-hover" onClick={() => { setQuery(ex); onRun(ex); }}
              style={{ textAlign: "left", background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.lg,
                padding: "18px 18px", fontSize: 16, color: T.ink2, minHeight: 60 }}>
              {ex}
            </button>
          ))}
        </div>
      )}
      {loading && <div style={{ marginTop: 16 }}><SearchSkeleton compact /></div>}
      {result && !loading && (
        <div style={{ marginTop: 16 }}>
          <AnswerCard result={result} feedback={feedback} onVote={onVote} compact
            onOpenSource={() => setExpanded(true)} />
          {m && expanded && (
            <div style={{ marginTop: 14, border: `1px solid ${T.line}`, borderRadius: radius.lg, overflow: "hidden", background: T.panel, boxShadow: T.shadowSm }}>
              <SourcePane doc={m.doc} activeIndex={m.passageIndex} onClose={() => setExpanded(false)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
