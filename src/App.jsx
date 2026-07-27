import { useState, useMemo, useRef, useEffect } from "react";

import { useTheme } from "./ThemeContext.jsx";
import { ROLES } from "./roles.js";
import { SEED_DOCS, visibleDocs } from "./data/seedDocs.js";
import { retrieve, synthesize } from "./lib/retrieval.js";

import Styles from "./components/Styles.jsx";
import Sidebar from "./components/Sidebar.jsx";
import DesktopSearch from "./components/DesktopSearch.jsx";
import FieldSearch from "./components/FieldSearch.jsx";
import UploadView from "./components/UploadView.jsx";
import AdminView from "./components/AdminView.jsx";
import Library from "./components/Library.jsx";

const TAB_TITLE = { search: "Search", library: "Library", upload: "Add source", admin: "Admin" };

/* ------------------------------------------------------------------ *
 * GridPilot AI  -  client-side RAG prototype (simulated backend)
 * All retrieval runs in-memory over a seeded mock document set;
 * no external LLM / vector DB calls.
 * ------------------------------------------------------------------ */

export default function App() {
  const { T } = useTheme();
  const [role, setRole] = useState("protection");
  const [tab, setTab] = useState("search");
  const [docs, setDocs] = useState(SEED_DOCS);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openDoc, setOpenDoc] = useState(null);
  const [log, setLog] = useState([]);
  const [feedback, setFeedback] = useState({});
  const pending = useRef(null);

  useEffect(() => () => clearTimeout(pending.current), []);

  const visible = useMemo(() => visibleDocs(docs, role), [docs, role]);

  const runQuery = (override) => {
    const q = (typeof override === "string" ? override : query).trim();
    if (!q) return;
    const match = retrieve(q, visible);
    if (match.empty) return;
    const searchMs = Math.round(900 + visible.length * 55 + Math.random() * 500);
    let declined = false, reason = "ok", confidence = match.confidence || 0;
    if (match.none || confidence < 25) { declined = true; reason = "unanswered"; confidence = 0; }
    else if (confidence < 60) reason = "lowconf";
    const res = {
      id: "r-" + Date.now(), query: q, role, searchMs, confidence, declined, reason,
      match: declined ? null : match, answer: declined ? null : synthesize(match),
    };
    setResult(null);
    setOpenDoc(null);
    setLoading(true);
    clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      setLoading(false);
      setResult(res);
      setLog((L) => [...L, { query: q, role, confidence, reason, ts: Date.now() }]);
    }, Math.min(searchMs, 900));
  };

  const changeRole = (r) => {
    setRole(r); setResult(null); setOpenDoc(null); setQuery(""); setLoading(false);
    clearTimeout(pending.current);
  };

  const feedbackStats = useMemo(() => {
    const vals = Object.values(feedback);
    return { up: vals.filter((v) => v === "up").length, down: vals.filter((v) => v === "down").length };
  }, [feedback]);

  const flaggedCount = log.filter((e) => e.reason !== "ok").length;

  return (
    <div className="gp-root" style={{
      fontFamily: T.sans, background: T.bg, height: "100vh", color: T.ink,
      display: "flex", overflow: "hidden", transition: "background 220ms ease, color 220ms ease",
    }}>
      <Styles />

      <Sidebar role={role} setRole={changeRole} tab={tab} setTab={setTab}
        flaggedCount={flaggedCount} visibleCount={visible.length} />

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{
          padding: "18px 28px 0", flexShrink: 0, display: "flex", alignItems: "baseline",
          justifyContent: "space-between",
        }}>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: -0.4, color: T.ink }}>
            {TAB_TITLE[tab]}
          </h1>
          <span style={{ fontSize: 12.5, color: T.faint, fontWeight: 500 }}>
            Viewing as <strong style={{ color: ROLES[role].color, fontWeight: 700 }}>{ROLES[role].label}</strong>
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, padding: "16px 28px 28px" }}>
          {tab === "search" && role === "field" && (
            <FieldSearch role={role} query={query} setQuery={setQuery} onRun={runQuery}
              result={result} loading={loading} feedback={result ? feedback[result.id] : null}
              onVote={(v) => result && setFeedback((f) => ({ ...f, [result.id]: v }))} />
          )}
          {tab === "search" && role !== "field" && (
            <DesktopSearch role={role} query={query} setQuery={setQuery} onRun={runQuery}
              result={result} loading={loading} feedback={result ? feedback[result.id] : null}
              onVote={(v) => result && setFeedback((f) => ({ ...f, [result.id]: v }))}
              openDoc={openDoc} setOpenDoc={setOpenDoc} docs={docs} />
          )}
          {tab === "library" && (
            <Library role={role} docs={docs} onAddSource={() => setTab("upload")} />
          )}
          {tab === "upload" && (
            <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
              <UploadView role={role} onAdd={(d) => { setDocs((D) => [...D, d]); }} />
            </div>
          )}
          {tab === "admin" && (
            <div className="gp-scroll" style={{ height: "100%", overflowY: "auto" }}>
              <AdminView log={log} feedbackStats={feedbackStats} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
