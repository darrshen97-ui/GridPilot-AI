import { useTheme } from "../ThemeContext.jsx";
import { band } from "../lib/retrieval.js";

export default function ConfidenceGauge({ conf }) {
  const { T } = useTheme();
  const b = band(conf, T);
  const cells = 10, filled = Math.round((conf / 100) * cells);
  return (
    <div role="meter" aria-valuenow={conf} aria-valuemin={0} aria-valuemax={100}
      aria-label={`Confidence ${conf} percent, ${b.label.toLowerCase()}`}
      style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div aria-hidden="true" style={{ display: "flex", gap: 2.5 }}>
        {Array.from({ length: cells }).map((_, i) => (
          <div key={i} style={{
            width: 5, height: 14, borderRadius: 2,
            background: i < filled ? b.color : T.lineSoft,
            transition: "background 260ms ease",
          }} />
        ))}
      </div>
      <span style={{ fontFamily: T.mono, fontSize: 12.5, fontWeight: 600, color: b.color, fontVariantNumeric: "tabular-nums" }}>
        {conf}%
      </span>
    </div>
  );
}
