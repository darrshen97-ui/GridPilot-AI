import { useTheme } from "../ThemeContext.jsx";

export default function Styles() {
  const { T } = useTheme();
  return (
    <style>{`
      * { box-sizing: border-box; }
      .gp-root ::selection { background: rgba(10,132,255,.28); }
      .gp-btn { cursor: pointer; border: none; font-family: ${T.sans}; background: transparent;
        transition: background 160ms ease, box-shadow 160ms ease, transform 90ms ease, color 160ms ease, opacity 160ms ease; }
      .gp-btn:active { transform: scale(0.97); }
      .gp-btn:disabled { cursor: default; }
      .gp-focus:focus-visible { outline: none; box-shadow: ${T.focusRing}; }
      .gp-input { transition: box-shadow 160ms ease, border-color 160ms ease; }
      .gp-input:focus { outline: none; border-color: ${T.brand}; box-shadow: ${T.focusRing}; }
      .gp-card { animation: gpRise 260ms cubic-bezier(.2,.8,.2,1) 1; }
      @keyframes gpRise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      .gp-passage-hit { animation: gpPulse 1.1s ease-out 1; }
      @keyframes gpPulse { 0% { background: ${T.brand}22; } 100% { background: transparent; } }
      @keyframes gpSpin { to { transform: rotate(360deg); } }
      .gp-spin { animation: gpSpin 0.9s linear infinite; }
      @keyframes gpShimmer { 0% { opacity: .5; } 50% { opacity: 1; } 100% { opacity: .5; } }
      .gp-shimmer { animation: gpShimmer 1.3s ease-in-out infinite; }
      .gp-scroll::-webkit-scrollbar { width: 9px; height: 9px; }
      .gp-scroll::-webkit-scrollbar-thumb { background: ${T.faint}55; border-radius: 6px; border: 2px solid transparent; background-clip: padding-box; }
      .gp-scroll::-webkit-scrollbar-track { background: transparent; }
      .gp-hover:hover { background: ${T.panelSunken}; }
      @media (prefers-reduced-motion: reduce) {
        .gp-passage-hit, .gp-card, .gp-spin, .gp-shimmer { animation: none; }
        .gp-btn, .gp-input { transition: none; }
      }
    `}</style>
  );
}
