import { Search, Upload, LayoutDashboard, Zap, Sun, Moon, FileText, BookOpen } from "lucide-react";
import { useTheme } from "../ThemeContext.jsx";
import { ROLES } from "../roles.js";

function SectionLabel({ children }) {
  const { T } = useTheme();
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, color: T.faint, textTransform: "uppercase",
      letterSpacing: 0.6, padding: "0 12px", marginBottom: 6,
    }}>{children}</div>
  );
}

function NavRow({ active, onClick, Icon, label, badge, activeColor }) {
  const { T, radius, motion } = useTheme();
  return (
    <button className="gp-btn gp-focus" onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 10, width: "100%",
        padding: "8px 12px", borderRadius: radius.md, marginBottom: 2,
        background: active ? (activeColor ? `${activeColor}1F` : T.panelSunken) : "transparent",
        color: active ? (activeColor || T.brand) : T.ink2,
        fontWeight: active ? 600 : 500, fontSize: 13.5,
        transition: `background ${motion.fast}, color ${motion.fast}`,
        textAlign: "left",
      }}>
      <Icon size={16} strokeWidth={2.25} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span style={{
          fontFamily: "inherit", fontSize: 11, fontWeight: 700, color: "#fff", background: T.amber,
          borderRadius: 99, minWidth: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 5px",
        }}>{badge}</span>
      )}
    </button>
  );
}

export default function Sidebar({ role, setRole, tab, setTab, flaggedCount, visibleCount }) {
  const { T, radius, mode, toggle } = useTheme();

  return (
    <div style={{
      width: 252, flexShrink: 0, height: "100%", display: "flex", flexDirection: "column",
      background: T.sidebar, backdropFilter: "blur(24px) saturate(1.6)", WebkitBackdropFilter: "blur(24px) saturate(1.6)",
      borderRight: `1px solid ${T.line}`, padding: "16px 10px",
    }}>
      {/* brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 10px 18px" }}>
        <div style={{
          width: 30, height: 30, borderRadius: radius.sm, background: T.brand,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 2px 8px ${T.brand}55`,
        }}>
          <Zap size={16} color="#fff" fill="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: -0.2, color: T.ink, lineHeight: 1.1 }}>GridPilot AI</div>
          <div style={{ fontSize: 10.5, color: T.faint, fontFamily: T.mono }}>source-cited assistant</div>
        </div>
      </div>

      {/* role switcher */}
      <SectionLabel>View as</SectionLabel>
      <div style={{ marginBottom: 18 }}>
        {Object.entries(ROLES).map(([k, r]) => (
          <NavRow key={k} active={role === k} onClick={() => setRole(k)} Icon={r.Icon} label={r.short} activeColor={r.color} />
        ))}
      </div>

      {/* nav */}
      <SectionLabel>Workspace</SectionLabel>
      <div>
        <NavRow active={tab === "search"} onClick={() => setTab("search")} Icon={Search} label="Search" />
        <NavRow active={tab === "library"} onClick={() => setTab("library")} Icon={BookOpen} label="Library" />
        <NavRow active={tab === "upload"} onClick={() => setTab("upload")} Icon={Upload} label="Add source" />
        <NavRow active={tab === "admin"} onClick={() => setTab("admin")} Icon={LayoutDashboard} label="Admin" badge={flaggedCount} />
      </div>

      <div style={{ flex: 1 }} />

      {/* footer */}
      <div style={{ borderTop: `1px solid ${T.lineSoft}`, paddingTop: 10, marginTop: 8 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 10px 8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: T.faint }}>
            <FileText size={12} /> <span style={{ fontFamily: T.mono }}>{visibleCount}</span> docs visible
          </div>
          <button className="gp-btn gp-focus" onClick={toggle} title="Toggle appearance"
            style={{
              width: 26, height: 26, borderRadius: radius.pill, background: T.panelSunken,
              display: "flex", alignItems: "center", justifyContent: "center", color: T.ink2,
            }}>
            {mode === "dark" ? <Sun size={13} /> : <Moon size={13} />}
          </button>
        </div>
      </div>
    </div>
  );
}
