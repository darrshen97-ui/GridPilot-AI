import { CheckCircle2, AlertTriangle } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { band } from "../lib/retrieval.js";
import DeclineCard from "./DeclineCard.jsx";
import ConfidenceGauge from "./ConfidenceGauge.jsx";
import CitationChip from "./CitationChip.jsx";
import FeedbackBar from "./FeedbackBar.jsx";
import InstrumentReadout from "./InstrumentReadout.jsx";

export default function AnswerCard({ result, feedback, onVote, onOpenSource, compact }) {
  const { T, radius } = useTheme();
  if (result.declined) return <DeclineCard result={result} />;
  const b = band(result.confidence, T);
  const m = result.match;
  return (
    <div className="gp-card" style={{ border: `1px solid ${T.line}`, borderRadius: radius.lg, background: T.panel, overflow: "hidden", boxShadow: T.shadowSm }}>
      <div style={{ padding: compact ? "18px 18px 16px" : "18px 20px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: radius.pill, background: b.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CheckCircle2 size={13} color={b.color} />
            </div>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: b.color, textTransform: "uppercase", letterSpacing: .5 }}>{b.label}</span>
          </div>
          <ConfidenceGauge conf={result.confidence} />
        </div>

        <p style={{ margin: "0 0 16px", fontSize: compact ? 17 : 15.5, lineHeight: 1.65, color: T.ink, fontWeight: 400 }}>
          {result.answer}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: T.faint, textTransform: "uppercase", letterSpacing: .6, fontWeight: 600 }}>Source</span>
          <CitationChip doc={m.doc} passage={m.passage} onOpen={() => onOpenSource(m.doc, m.passageIndex)} />
        </div>
      </div>

      {result.confidence < 60 && (
        <div style={{ padding: "9px 20px", background: T.amberBg, borderTop: `1px solid ${T.line}`, fontSize: 12.5, color: T.amber, display: "flex", alignItems: "center", gap: 7 }}>
          <AlertTriangle size={13} /> Below the 60% threshold. Flagged to the admin dashboard for review.
        </div>
      )}

      <div style={{ padding: "12px 20px", borderTop: `1px solid ${T.lineSoft}`, background: T.panelAlt,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <FeedbackBar value={feedback} onVote={onVote} />
        <InstrumentReadout ms={result.searchMs} />
      </div>
    </div>
  );
}
