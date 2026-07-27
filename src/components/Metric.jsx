import { useTheme } from "../ThemeContext.jsx";

export default function Metric({ label, value, color }) {
  const { T, radius } = useTheme();
  return (
    <div style={{ flex: 1, minWidth: 130, border: `1px solid ${T.line}`, borderRadius: radius.lg, padding: "16px 18px", background: T.panel, boxShadow: T.shadowSm }}>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || T.ink, letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{value}</div>
      <div style={{ fontSize: 12, color: T.sub, marginTop: 3 }}>{label}</div>
    </div>
  );
}
