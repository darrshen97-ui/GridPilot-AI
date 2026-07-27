import { Search } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { EXAMPLES } from "../data/examples.js";
import { useIsCompact } from "../hooks/useMediaQuery.js";
import SearchBar from "./SearchBar.jsx";
import AnswerCard from "./AnswerCard.jsx";
import SourcePane from "./SourcePane.jsx";
import SearchSkeleton from "./SearchSkeleton.jsx";

export default function DesktopSearch({ role, query, setQuery, onRun, result, loading, feedback, onVote, openDoc, setOpenDoc, docs }) {
  const { T, radius } = useTheme();
  const isCompact = useIsCompact();
  const roleColor = ROLES[role].color;
  const openObj = openDoc ? docs.find((d) => d.id === openDoc.docId) : null;

  const resultsColumn = (
    <div className="gp-scroll" style={{ overflowY: isCompact ? "visible" : "auto", paddingRight: isCompact ? 0 : 4 }}>
      <SearchBar query={query} setQuery={setQuery} onRun={onRun} roleColor={roleColor} />
      {!result && !loading && (
        <div style={{ marginTop: 22 }}>
          <div style={{ fontSize: 11.5, color: T.faint, textTransform: "uppercase", letterSpacing: .6, fontWeight: 600, marginBottom: 10 }}>Try asking</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {EXAMPLES.map((ex) => (
              <button key={ex} className="gp-btn gp-focus gp-hover" onClick={() => { setQuery(ex); onRun(ex); }}
                style={{ textAlign: "left", background: T.panel, border: `1px solid ${T.line}`, borderRadius: radius.md,
                  padding: "12px 14px", fontSize: 13.5, color: T.ink2, display: "flex", alignItems: "center", gap: 9 }}>
                <Search size={14} color={T.faint} aria-hidden="true" /> {ex}
              </button>
            ))}
          </div>
        </div>
      )}
      {loading && <div style={{ marginTop: 16 }}><SearchSkeleton /></div>}
      {result && !loading && (
        <div style={{ marginTop: 16 }}>
          <AnswerCard result={result} feedback={feedback} onVote={onVote}
            onOpenSource={(d, i) => setOpenDoc({ docId: d.id, passageIndex: i })} />
        </div>
      )}
    </div>
  );

  if (isCompact) {
    // phone: one column; the source viewer appears below the answer when a citation is opened
    return (
      <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
        {resultsColumn}
        {openObj && (
          <div style={{ marginTop: 14, border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel, overflow: "hidden", boxShadow: T.shadowSm }}>
            <SourcePane doc={openObj} activeIndex={openDoc ? openDoc.passageIndex : -1} onClose={() => setOpenDoc(null)} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, height: "100%" }}>
      {resultsColumn}
      <div style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel, overflow: "hidden", boxShadow: T.shadowSm }}>
        <SourcePane doc={openObj} activeIndex={openDoc ? openDoc.passageIndex : -1} onClose={() => setOpenDoc(null)} />
      </div>
    </div>
  );
}
