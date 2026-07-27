import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function FeedbackBar({ value, onVote }) {
  const { T, radius } = useTheme();
  const btn = (kind, Icon, on) => (
    <button className="gp-btn gp-focus" onClick={() => onVote(value === kind ? null : kind)}
      aria-pressed={value === kind}
      title={kind === "up" ? "Answer was helpful" : "Answer needs work"}
      style={{
        display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px",
        borderRadius: radius.sm, border: `1px solid ${value === kind ? on : T.line}`,
        background: value === kind ? (kind === "up" ? T.greenBg : T.redBg) : T.panel,
        color: value === kind ? on : T.sub, fontSize: 12, fontWeight: 600,
      }}>
      <Icon size={13} /> {kind === "up" ? "Helpful" : "Needs work"}
    </button>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 12, color: T.faint }}>Useful?</span>
      {btn("up", ThumbsUp, T.green)}
      {btn("down", ThumbsDown, T.red)}
    </div>
  );
}
