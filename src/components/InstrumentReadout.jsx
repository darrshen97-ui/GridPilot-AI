import { Clock } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";

export default function InstrumentReadout({ ms }) {
  const { T, radius } = useTheme();
  const secs = (ms / 1000).toFixed(1);
  const savedMin = Math.max(0, (22 - ms / 60000)).toFixed(0);
  return (
    <div style={{ display: "flex", alignItems: "stretch", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: T.panelAlt, borderRadius: radius.sm }}>
        <Clock size={13} color={T.brand} />
        <span style={{ fontFamily: T.mono, fontWeight: 700, fontSize: 13, color: T.ink, fontVariantNumeric: "tabular-nums" }}>{secs}s</span>
        <span style={{ fontSize: 10.5, color: T.faint, textTransform: "uppercase", letterSpacing: .5 }}>lookup</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: T.greenBg, borderRadius: radius.sm }}>
        <span style={{ fontFamily: T.mono, fontWeight: 700, fontSize: 12, color: T.green }}>~{savedMin} min</span>
        <span style={{ fontSize: 10.5, color: T.green, textTransform: "uppercase", letterSpacing: .5 }}>saved</span>
      </div>
    </div>
  );
}
