import { LayoutDashboard, Activity } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";
import { band } from "../lib/retrieval.js";
import Metric from "./Metric.jsx";

export default function AdminView({ log, feedbackStats }) {
  const { T, radius } = useTheme();
  const flagged = log.filter((e) => e.reason !== "ok");
  const avgConf = log.length ? Math.round(log.reduce((a, e) => a + e.confidence, 0) / log.length) : 0;
  const declineRate = log.length ? Math.round((log.filter((e) => e.reason === "unanswered").length / log.length) * 100) : 0;
  return (
    <div className="gp-card" style={{ maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 18 }}>
        <div style={{ width: 30, height: 30, borderRadius: radius.pill, background: T.brand + "1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LayoutDashboard size={15} color={T.brand} />
        </div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: -.2, color: T.ink }}>Admin dashboard</h2>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <Metric label="Total searches" value={log.length} />
        <Metric label="Flagged / low-confidence" value={flagged.length} color={flagged.length ? T.amber : T.ink} />
        <Metric label="Avg. confidence" value={log.length ? avgConf + "%" : "—"} />
        <Metric label="Decline rate" value={log.length ? declineRate + "%" : "—"} />
        <Metric label="Helpful votes" value={feedbackStats.up} color={T.green} />
      </div>

      <div style={{ fontSize: 12, fontWeight: 700, color: T.ink2, textTransform: "uppercase", letterSpacing: .5, marginBottom: 10 }}>
        Low-confidence &amp; unanswered queries
      </div>
      {flagged.length === 0 ? (
        <div style={{ border: `1px dashed ${T.line}`, borderRadius: radius.lg, padding: 32, textAlign: "center", color: T.faint, fontSize: 13.5 }}>
          <Activity size={22} style={{ marginBottom: 8 }} />
          <div>No flagged queries yet. Anything under 60% confidence, or with no matching source, lands here for a content owner to act on.</div>
        </div>
      ) : (
        <div style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, overflow: "hidden", boxShadow: T.shadowSm }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 110px 110px", background: T.panelAlt,
            borderBottom: `1px solid ${T.line}`, padding: "10px 16px", fontSize: 11, fontWeight: 700, color: T.sub, textTransform: "uppercase", letterSpacing: .5 }}>
            <div>Query</div><div>Role</div><div>Confidence</div><div>Reason</div>
          </div>
          {flagged.slice().reverse().map((e, i) => {
            const b = band(e.confidence, T);
            return (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 120px 110px 110px", padding: "12px 16px",
                borderBottom: i < flagged.length - 1 ? `1px solid ${T.lineSoft}` : "none", alignItems: "center", background: T.panel }}>
                <div style={{ fontSize: 13.5, color: T.ink, paddingRight: 10 }}>{e.query}</div>
                <div style={{ fontSize: 12.5, color: ROLES[e.role].color, fontWeight: 600 }}>{ROLES[e.role].short}</div>
                <div style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 700, color: b.color }}>
                  {e.reason === "unanswered" ? "—" : e.confidence + "%"}
                </div>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: radius.pill,
                    background: e.reason === "unanswered" ? T.redBg : T.amberBg, color: e.reason === "unanswered" ? T.red : T.amber }}>
                    {e.reason === "unanswered" ? "Unanswered" : "Low conf."}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
