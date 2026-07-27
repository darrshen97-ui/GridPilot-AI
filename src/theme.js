/* Apple-inspired design tokens: light + dark palettes sharing one shape,
 * plus shared scales for radius, elevation, spacing, and motion. */

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const spacing = (n) => n * 4;

export const motion = {
  fast: "160ms cubic-bezier(.4,0,.2,1)",
  base: "220ms cubic-bezier(.4,0,.2,1)",
  slow: "360ms cubic-bezier(.2,.8,.2,1)",
};

export const font = {
  mono: '"SF Mono", ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace',
  sans: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Helvetica, Arial, sans-serif',
};

const shared = {
  brand: "#0071E3",
  brandBright: "#0A84FF",
  brandInk: "#FFFFFF",
  amber: "#FF9500",
  green: "#30B750",
  red: "#FF3B30",
  purple: "#AF52DE",
  mono: font.mono,
  sans: font.sans,
};

export const lightTheme = {
  ...shared,
  mode: "light",
  bg: "#F5F5F7",
  sidebar: "rgba(246,246,248,0.72)",
  panel: "#FFFFFF",
  panelAlt: "#F8F8FA",
  panelSunken: "#F0F0F3",
  line: "rgba(60,60,67,0.13)",
  lineSoft: "rgba(60,60,67,0.07)",
  ink: "#1D1D1F",
  ink2: "#3A3A3C",
  sub: "#6E6E73",
  faint: "#98989D",
  amberBg: "#FFF3E0",
  greenBg: "#E7F8EB",
  redBg: "#FFEDEC",
  shadowSm: "0 1px 2px rgba(0,0,0,.05)",
  shadowMd: "0 6px 20px rgba(0,0,0,.08)",
  shadowLg: "0 20px 48px rgba(0,0,0,.14)",
  focusRing: "0 0 0 4px rgba(10,132,255,.22)",
  scrim: "rgba(0,0,0,.28)",
};

export const darkTheme = {
  ...shared,
  mode: "dark",
  brand: "#0A84FF",
  bg: "#000000",
  sidebar: "rgba(28,28,30,0.72)",
  panel: "#1C1C1E",
  panelAlt: "#242426",
  panelSunken: "#141416",
  line: "rgba(255,255,255,0.12)",
  lineSoft: "rgba(255,255,255,0.06)",
  ink: "#F5F5F7",
  ink2: "#E5E5E7",
  sub: "#98989D",
  faint: "#6E6E73",
  amberBg: "rgba(255,149,0,0.16)",
  greenBg: "rgba(48,183,80,0.16)",
  redBg: "rgba(255,59,48,0.16)",
  shadowSm: "0 1px 2px rgba(0,0,0,.4)",
  shadowMd: "0 6px 24px rgba(0,0,0,.5)",
  shadowLg: "0 24px 56px rgba(0,0,0,.6)",
  focusRing: "0 0 0 4px rgba(10,132,255,.35)",
  scrim: "rgba(0,0,0,.5)",
};
